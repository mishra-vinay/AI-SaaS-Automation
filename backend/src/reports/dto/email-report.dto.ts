import { IsEmail, IsOptional, IsString, MaxLength } from 'class-validator';

export class EmailReportDto {
  @IsEmail()
  sentTo: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  message?: string;
}
