import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  constructor(private readonly config: ConfigService) {}

  async sendReportEmail(input: {
    to: string;
    subject: string;
    html: string;
    text: string;
  }): Promise<'sent' | 'drafted'> {
    const host = this.config.get<string>('EMAIL_HOST');
    const user = this.config.get<string>('EMAIL_USER');
    const pass = this.config.get<string>('EMAIL_PASS');

    if (!host || !user || !pass) return 'drafted';

    const transporter = nodemailer.createTransport({
      host,
      port: Number(this.config.get<string>('EMAIL_PORT') || 587),
      secure: Number(this.config.get<string>('EMAIL_PORT') || 587) === 465,
      auth: { user, pass },
    });

    await transporter.sendMail({
      from: this.config.get<string>('EMAIL_FROM') || 'DocuInsight AI <reports@docuinsight.local>',
      to: input.to,
      subject: input.subject,
      html: input.html,
      text: input.text,
    });

    return 'sent';
  }
}
