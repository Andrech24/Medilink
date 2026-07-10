import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { MessagesService } from './messages.service';
import { SendMessageDto } from './dto/send-message.dto';

@ApiTags('mensajes')
@Controller('mensajes')
export class MessagesController {
  constructor(private readonly messages: MessagesService) {}
  @Get() @ApiOperation({ summary: 'Lista mensajes entre nodos' }) list() { return this.messages.list(); }
  @Post('enviar') @ApiOperation({ summary: 'Envia mensaje y aplica reglas de Lamport' }) send(@Body() dto: SendMessageDto) { return this.messages.send(dto.originNodeCode, dto.destinationNodeCode, dto.type, dto.payload); }
  @Get(':id') @ApiOperation({ summary: 'Detalle de mensaje' }) byId(@Param('id') id: string) { return this.messages.byId(id); }
}
