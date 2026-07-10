import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class CreatePatientDto {
  @ApiProperty({ example: '1799999999' }) @IsString() cedula: string;
  @ApiProperty({ example: 'Juan Perez' }) @IsString() fullName: string;
  @ApiProperty({ example: 45 }) @IsInt() @Min(0) @Max(130) age: number;
  @ApiProperty({ example: 'O+' }) @IsString() bloodType: string;
  @ApiPropertyOptional({ example: 'Penicilina' }) @IsOptional() @IsString() allergies?: string;
  @ApiPropertyOptional({ example: 'Hipertension controlada' }) @IsOptional() @IsString() medicalHistory?: string;
}
