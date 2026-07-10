import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsObject, IsOptional, IsString, Max, Min, ValidateNested } from 'class-validator';

export class InlinePatientDto {
  @ApiProperty({ example: '1799999999' }) @IsString() cedula: string;
  @ApiProperty({ example: 'Juan Perez' }) @IsString() fullName: string;
  @ApiProperty({ example: 45 }) @IsInt() @Min(0) @Max(130) age: number;
  @ApiProperty({ example: 'O+' }) @IsString() bloodType: string;
  @ApiPropertyOptional({ example: 'Ninguna conocida' }) @IsOptional() @IsString() allergies?: string;
  @ApiPropertyOptional({ example: 'Sin antecedentes relevantes' }) @IsOptional() @IsString() medicalHistory?: string;
}
export class CreateEmergencyDto {
  @ApiProperty({ example: 'INFARTO AGUDO' }) @IsString() type: string;
  @ApiProperty({ example: 'CRITICA' }) @IsString() priority: string;
  @ApiProperty({ example: 'Av. Amazonas y Naciones Unidas, Quito' }) @IsString() location: string;
  @ApiPropertyOptional({ example: 'Paciente masculino con dolor toracico' }) @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional({ example: 'OP911-UIO-001' }) @IsOptional() @IsString() operatorNodeCode?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() patientId?: string;
  @ApiPropertyOptional({ example: '1712345678' }) @IsOptional() @IsString() cedula?: string;
  @ApiPropertyOptional() @IsOptional() @IsObject() @ValidateNested() @Type(() => InlinePatientDto) patient?: InlinePatientDto;
}
