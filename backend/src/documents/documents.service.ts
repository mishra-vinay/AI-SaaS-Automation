import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DocumentStatus } from '@prisma/client';
import { join } from 'path';
import { PrismaService } from '../prisma/prisma.service';
import { QueueService } from '../queue/queue.service';
import { DocumentQueryDto } from './dto/document-query.dto';

@Injectable()
export class DocumentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly queueService: QueueService,
  ) {}

  async upload(file: Express.Multer.File, userId: string) {
    if (!file.size) throw new BadRequestException('This PDF appears to be empty. Upload a readable document.');

    const fileUrl = `/uploads/${file.filename}`;
    const document = await this.prisma.document.create({
      data: {
        userId,
        fileName: file.originalname,
        fileUrl,
        fileSize: file.size,
        status: DocumentStatus.uploaded,
      },
    });

    await this.queueService.addPdfProcessingJob({
      documentId: document.id,
      userId,
      fileUrl,
      filePath: join(process.cwd(), 'uploads', file.filename),
    });

    return document;
  }

  list(userId: string, query: DocumentQueryDto) {
    return this.prisma.document.findMany({
      where: {
        userId,
        status: query.status ? (query.status as DocumentStatus) : undefined,
      },
      include: { report: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async get(id: string, userId: string) {
    const document = await this.prisma.document.findFirst({ where: { id, userId }, include: { report: true } });
    if (!document) throw new NotFoundException('Document not found.');
    return document;
  }

  async status(id: string, userId: string) {
    const document = await this.get(id, userId);
    return {
      id: document.id,
      status: document.status,
      errorMessage: document.errorMessage,
      reportId: document.report?.id || null,
      updatedAt: document.updatedAt,
    };
  }
}
