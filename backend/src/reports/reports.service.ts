import { Injectable, NotFoundException } from '@nestjs/common';
import { DocumentStatus, EmailStatus } from '@prisma/client';
import { ConfigService } from '@nestjs/config';
import { EmailService } from '../email/email.service';
import { PrismaService } from '../prisma/prisma.service';
import { EmailReportDto } from './dto/email-report.dto';
import { ReportQueryDto } from './dto/report-query.dto';

@Injectable()
export class ReportsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly emailService: EmailService,
    private readonly config: ConfigService,
  ) {}

  list(userId: string, query: ReportQueryDto) {
    const search = query.search?.trim();
    return this.prisma.report.findMany({
      where: {
        document: {
          userId,
          status: query.status ? (query.status as DocumentStatus) : undefined,
        },
        sentiment: query.sentiment,
        OR: search
          ? [
              { summaryShort: { contains: search, mode: 'insensitive' } },
              { summaryLong: { contains: search, mode: 'insensitive' } },
              { document: { fileName: { contains: search, mode: 'insensitive' } } },
            ]
          : undefined,
      },
      include: { document: true, emailLogs: { orderBy: { createdAt: 'desc' } } },
      orderBy: { createdAt: query.sort === 'oldest' ? 'asc' : 'desc' },
    });
  }

  async get(id: string, userId: string) {
    const report = await this.prisma.report.findFirst({
      where: { id, document: { userId } },
      include: { document: true, emailLogs: { orderBy: { createdAt: 'desc' } } },
    });
    if (!report) throw new NotFoundException('Report not found.');
    return report;
  }

  async emailReport(id: string, userId: string, dto: EmailReportDto) {
    const report = await this.get(id, userId);
    const reportUrl = `${this.config.get<string>('FRONTEND_URL') || 'http://localhost:3000'}/reports/${report.id}`;
    const subject = `DocuInsight report: ${report.document.fileName}`;
    const text = this.buildTextEmail(report, dto.message, reportUrl);
    const html = this.buildHtmlEmail(report, dto.message, reportUrl);

    try {
      const status = await this.emailService.sendReportEmail({ to: dto.sentTo, subject, text, html });
      const log = await this.prisma.emailLog.create({
        data: { reportId: report.id, sentTo: dto.sentTo, status: status as EmailStatus },
      });
      return { status, log };
    } catch (error) {
      const log = await this.prisma.emailLog.create({
        data: { reportId: report.id, sentTo: dto.sentTo, status: EmailStatus.failed },
      });
      return { status: 'failed', log, message: 'Email sending failed. Check SMTP configuration.' };
    }
  }

  async remove(id: string, userId: string) {
    await this.get(id, userId);
    await this.prisma.report.delete({ where: { id } });
    return { ok: true };
  }

  private buildTextEmail(report: any, message: string | undefined, reportUrl: string) {
    const lines = [
      message || '',
      `Document: ${report.document.fileName}`,
      `Sentiment: ${report.sentiment}`,
      '',
      'Short summary:',
      report.summaryShort,
      '',
      'Key insights:',
      ...this.array(report.keyPoints).map((item, index) => `${index + 1}. ${item}`),
      '',
      'Action items:',
      ...this.array(report.actionItems).map((item, index) => `${index + 1}. ${item}`),
      '',
      `View report: ${reportUrl}`,
    ];
    return lines.filter(Boolean).join('\n');
  }

  private buildHtmlEmail(report: any, message: string | undefined, reportUrl: string) {
    const insights = this.array(report.keyPoints).map((item) => `<li>${this.escape(item)}</li>`).join('');
    const actions = this.array(report.actionItems).map((item) => `<li>${this.escape(item)}</li>`).join('');
    return `
      <div style="font-family:Arial,sans-serif;color:#111827;line-height:1.6">
        ${message ? `<p>${this.escape(message)}</p>` : ''}
        <h2>DocuInsight AI Report</h2>
        <p><strong>Document:</strong> ${this.escape(report.document.fileName)}</p>
        <p><strong>Sentiment:</strong> ${this.escape(report.sentiment)}</p>
        <h3>Short summary</h3><p>${this.escape(report.summaryShort)}</p>
        <h3>Key insights</h3><ul>${insights}</ul>
        <h3>Action items</h3><ul>${actions}</ul>
        <p><a href="${reportUrl}">View report</a></p>
      </div>`;
  }

  private array(value: unknown): string[] {
    return Array.isArray(value) ? value.map(String) : [];
  }

  private escape(value: string) {
    return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
}
