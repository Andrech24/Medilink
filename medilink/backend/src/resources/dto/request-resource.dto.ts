import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class RequestResourceDto {
  @ApiProperty({ example: 'REC-CAMA_UCI-HNHU-012' }) @IsString() resourceCode: string;
  @ApiProperty({ example: 'AMB-UIO-042' }) @IsString() requesterNodeCode: string;
  @ApiPropertyOptional() @IsOptional() @IsString() emergencyId?: string;
  @ApiPropertyOptional({ default: false }) @IsOptional() @IsBoolean() autoArbitrate?: boolean;
}
