import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsNumber, IsOptional, IsString } from 'class-validator';

export class AddVitalsDto {
  @ApiProperty({ example: 'uuid-emergencia' }) @IsString() emergencyId: string;
  @ApiProperty({ example: 'PARA-UIO-042' }) @IsString() paramedicNodeCode: string;
  @ApiProperty({ example: 110 }) @IsInt() heartRate: number;
  @ApiProperty({ example: '90/60' }) @IsString() bloodPressure: string;
  @ApiProperty({ example: 88 }) @IsInt() oxygenSaturation: number;
  @ApiProperty({ example: 36.8 }) @IsNumber() temperature: number;
  @ApiPropertyOptional({ example: 'Paciente consciente' }) @IsOptional() @IsString() notes?: string;
}
