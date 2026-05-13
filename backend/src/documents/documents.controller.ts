import { BadRequestException, Controller, Get, Param, Post, Query, Request, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { existsSync, mkdirSync } from 'fs';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { DocumentQueryDto } from './dto/document-query.dto';
import { DocumentsService } from './documents.service';

const uploadDir = join(process.cwd(), 'uploads');
if (!existsSync(uploadDir)) mkdirSync(uploadDir, { recursive: true });

const pdfUploadInterceptor = FileInterceptor('file', {
  storage: diskStorage({
    destination: uploadDir,
    filename: (_req, file, callback) => {
      const safeBase = file.originalname
        .replace(extname(file.originalname), '')
        .replace(/[^a-zA-Z0-9-_]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 90) || 'document';
      callback(null, `${Date.now()}-${safeBase}.pdf`);
    },
  }),
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    const isPdf = file.mimetype === 'application/pdf' || file.originalname.toLowerCase().endsWith('.pdf');
    callback(null, isPdf);
  },
});

@Controller('documents')
@UseGuards(JwtAuthGuard)
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Post('upload')
  @UseInterceptors(pdfUploadInterceptor)
  upload(@UploadedFile() file: Express.Multer.File, @Request() req: { user: { id: string } }) {
    if (!file) throw new BadRequestException('Only PDF files are supported.');
    return this.documentsService.upload(file, req.user.id);
  }

  @Get()
  list(@Request() req: { user: { id: string } }, @Query() query: DocumentQueryDto) {
    return this.documentsService.list(req.user.id, query);
  }

  @Get(':id/status')
  status(@Param('id') id: string, @Request() req: { user: { id: string } }) {
    return this.documentsService.status(id, req.user.id);
  }

  @Get(':id')
  get(@Param('id') id: string, @Request() req: { user: { id: string } }) {
    return this.documentsService.get(id, req.user.id);
  }
}
