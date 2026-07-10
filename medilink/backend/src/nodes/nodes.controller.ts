import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiOperation, ApiProperty, ApiTags } from '@nestjs/swagger';
import { IsIn } from 'class-validator';
import { NodesService } from './nodes.service';

class UpdateNodeStatusDto {
  @ApiProperty({ enum: ['DISPONIBLE', 'EN_EMERGENCIA', 'LIBERADO', 'CAIDO'] })
  @IsIn(['DISPONIBLE', 'EN_EMERGENCIA', 'LIBERADO', 'CAIDO'])
  status: 'DISPONIBLE' | 'EN_EMERGENCIA' | 'LIBERADO' | 'CAIDO';
}

@ApiTags('nodos')
@Controller('nodos')
export class NodesController {
  constructor(private readonly nodes: NodesService) {}
  @Get() @ApiOperation({ summary: 'Lista nodos con estado, liderazgo y reloj Lamport' }) list() { return this.nodes.list(); }
  @Post('simular-fallo') @ApiOperation({ summary: 'Marca coordinador actual como CAIDO' }) simulateFailure() { return this.nodes.simulateFailure(); }
  @Post('elegir-lider') @ApiOperation({ summary: 'Elige nuevo coordinador' }) electLeader() { return this.nodes.electLeader(); }
  @Patch(':id/estado') @ApiOperation({ summary: 'Cambia estado de nodo' }) updateStatus(@Param('id') code: string, @Body() dto: UpdateNodeStatusDto) { return this.nodes.updateStatus(code, dto.status); }
  @Post(':id/heartbeat') heartbeat(@Param('id') code: string) { return this.nodes.heartbeat(code); }
  @Post(':id/restaurar') restore(@Param('id') code: string) { return this.nodes.restore(code); }
}
