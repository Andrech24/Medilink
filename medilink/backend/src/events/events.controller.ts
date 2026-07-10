import { Controller, Get, Param } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { EventsService } from './events.service';

@ApiTags('eventos')
@Controller('eventos')
export class EventsController {
  constructor(private readonly events: EventsService) {}

  @Get()
  @ApiOperation({ summary: 'Lista todos los eventos distribuidos' })
  list() { return this.events.list(); }

  @Get('orden-causal')
  @ApiOperation({ summary: 'Eventos en orden total: Lamport + desempate por nodo' })
  causalOrder() { return this.events.causalOrder(); }

  @Get('nodo/:nodeId')
  @ApiOperation({ summary: 'Eventos generados por un nodo' })
  byNode(@Param('nodeId') nodeId: string) { return this.events.byNode(nodeId); }
}
