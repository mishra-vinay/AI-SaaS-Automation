import { Body, Controller, Delete, Get, Param, Post, Query, Request, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { EmailReportDto } from './dto/email-report.dto';
import { ReportQueryDto } from './dto/report-query.dto';
import { ReportsService } from './reports.service';

@Controller('reports')
@UseGuards(JwtAuthGuard)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get()
  list(@Request() req: { user: { id: string } }, @Query() query: ReportQueryDto) {
    return this.reportsService.list(req.user.id, query);
  }

  @Get(':id')
  get(@Param('id') id: string, @Request() req: { user: { id: string } }) {
    return this.reportsService.get(id, req.user.id);
  }

  @Post(':id/email')
  email(@Param('id') id: string, @Request() req: { user: { id: string } }, @Body() dto: EmailReportDto) {
    return this.reportsService.emailReport(id, req.user.id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req: { user: { id: string } }) {
    return this.reportsService.remove(id, req.user.id);
  }
}
