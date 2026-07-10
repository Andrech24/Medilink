import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsObject, IsOptional, IsString } from 'class-validator';

export class SendMessageDto {
  @ApiProperty({ example: 'OP911-UIO-001' }) @IsString() originNodeCode: string;
  @ApiProperty({ example: 'AMB-UIO-042' }) @IsString() destinationNodeCode: string;
  @ApiProperty({ example: 'REQUEST_DESPACHO' }) @IsString() type: string;
  @ApiPropertyOptional({ example: { nota: 'mensaje manual' } }) @IsOptional() @IsObject() payload?: Record<string, unknown>;
}
