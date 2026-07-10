import { Controller, Get, Param, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { LamportService } from './lamport.service';

@ApiTags('lamport')
@Controller('lamport')
export class LamportController {
  constructor(private readonly lamport: LamportService) {}

  @Get('relojes')
  @ApiOperation({ summary: 'Lista relojes Lamport de todos los nodos' })
  clocks() { return this.lamport.clocks(); }

  @Get(':nodeId')
  @ApiOperation({ summary: 'Obtiene el reloj Lamport de un nodo' })
  get(@Param('nodeId') nodeId: string) { return this.lamport.getClock(nodeId).then(lamportTime => ({ nodeId, lamportTime })); }

  @Post(':nodeId/tick')
  @ApiOperation({ summary: 'Incrementa manualmente el reloj Lamport de un nodo' })
  tick(@Param('nodeId') nodeId: string) { return this.lamport.tick(nodeId).then(lamportTime => ({ nodeId, lamportTime })); }
}
