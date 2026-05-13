import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentStatus } from '@prisma/client';
import { Job, Queue, Worker } from 'bullmq';
import { readFile } from 'fs/promises';
import IORedis from 'ioredis';
import * as pdfParseModule from 'pdf-parse';
import { AiService } from '../ai/ai.service';
import { PrismaService } from '../prisma/prisma.service';

export const PDF_PROCESSING_QUEUE = 'pdf-processing-queue';

type PdfProcessingJob = {
  documentId: string;
  userId: string;
  fileUrl: string;
  filePath: string;
};

@Injectable()
export class QueueService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(QueueService.name);
  private connection?: IORedis;
  private queue?: Queue<PdfProcessingJob>;
  private worker?: Worker<PdfProcessingJob>;

  constructor(
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
    private readonly aiService: AiService,
  ) {}

  onModuleInit() {
    const host = this.config.get<string>('REDIS_HOST') || '127.0.0.1';
    const port = Number(this.config.get<string>('REDIS_PORT') || 6379);
    this.connection = new IORedis({ host, port, maxRetriesPerRequest: null });
    this.connection.on('error', (error) => this.logger.warn(`Redis connection issue: ${error.message}`));

    this.queue = new Queue<PdfProcessingJob>(PDF_PROCESSING_QUEUE, { connection: this.connection });
    this.worker = new Worker<PdfProcessingJob>(PDF_PROCESSING_QUEUE, (job) => this.processPdf(job), {
      connection: this.connection,
      concurrency: 2,
    });
    this.worker.on('failed', (job, error) => this.logger.error(`Job ${job?.id} failed: ${error.message}`));
  }

  async onModuleDestroy() {
    await this.worker?.close();
    await this.queue?.close();
    await this.connection?.quit();
  }

  async addPdfProcessingJob(payload: PdfProcessingJob) {
    try {
      await this.queue?.add('process-pdf', payload, { attempts: 2, backoff: { type: 'exponential', delay: 5000 } });
    } catch (error) {
      this.logger.warn(`Queue unavailable, processing inline: ${error instanceof Error ? error.message : 'unknown error'}`);
      setTimeout(() => this.processPdf({ data: payload } as Job<PdfProcessingJob>), 100);
    }
  }

  private async processPdf(job: Job<PdfProcessingJob>) {
    const { documentId, filePath } = job.data;

    try {
      await this.prisma.document.update({
        where: { id: documentId },
        data: { status: DocumentStatus.processing, errorMessage: null },
      });

      const fileBuffer = await readFile(filePath);
      const pdfParse = (pdfParseModule as unknown as (buffer: Buffer) => Promise<{ text: string }>);
      const parsed = await pdfParse(fileBuffer);
      const text = this.cleanText(parsed.text || '');

      if (text.replace(/\s/g, '').length < 80) {
        throw new Error('This PDF does not contain readable text. OCR support can be added in the next version.');
      }

      const analysis = await this.aiService.analyzeDocument(text);
      await this.prisma.report.upsert({
        where: { documentId },
        update: {
          summaryShort: analysis.shortSummary,
          summaryLong: analysis.longSummary,
          keyPoints: analysis.keyInsights,
          actionItems: analysis.actionItems,
          sentiment: analysis.sentiment,
          recommendedNextSteps: analysis.recommendedNextSteps,
          aiModel: analysis.aiModel,
        },
        create: {
          documentId,
          summaryShort: analysis.shortSummary,
          summaryLong: analysis.longSummary,
          keyPoints: analysis.keyInsights,
          actionItems: analysis.actionItems,
          sentiment: analysis.sentiment,
          recommendedNextSteps: analysis.recommendedNextSteps,
          aiModel: analysis.aiModel,
        },
      });

      await this.prisma.document.update({ where: { id: documentId }, data: { status: DocumentStatus.completed } });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'PDF processing failed.';
      await this.prisma.document.update({
        where: { id: documentId },
        data: { status: DocumentStatus.failed, errorMessage: message },
      });
      throw error;
    }
  }

  private cleanText(text: string) {
    return text
      .replace(/\u0000/g, ' ')
      .replace(/[\t\f\v]+/g, ' ')
      .replace(/\r\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .split('\n')
      .map((line) => line.replace(/\s{2,}/g, ' ').trim())
      .filter(Boolean)
      .join('\n')
      .slice(0, 45000);
  }
}
