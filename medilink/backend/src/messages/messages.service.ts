import { Injectable, NotFoundException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { PrismaService } from '../prisma/prisma.service';
import { LamportService } from '../lamport/lamport.service';
import { RealtimeGateway } from '../websocket/realtime.gateway';
import { compactNodeCode } from '../common/node-priority';

@Injectable()
export class MessagesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly lamport: LamportService,
    private readonly realtime: RealtimeGateway,
  ) {}

  async send(originNodeCode: string, destinationNodeCode: string, type: string, payload: Record<string, unknown> = {}) {
    const sentTimestamp = await this.lamport.tick(originNodeCode);
    const shortUuid = uuidv4().replace(/-/g, '').slice(0, 6);
    const code = `MSG-${compactNodeCode(originNodeCode)}-${compactNodeCode(destinationNodeCode)}-${type}-${shortUuid}`;
    let message = await this.prisma.distributedMessage.create({
      data: { code, originNodeId: originNodeCode, destinationNodeId: destinationNodeCode, type, uuid: shortUuid, lamportTimestamp: sentTimestamp, status: 'SENT', payload: payload as object },
    });
    const receivedTimestamp = await this.lamport.receiveMessage(destinationNodeCode, sentTimestamp);
    message = await this.prisma.distributedMessage.update({ where: { id: message.id }, data: { status: 'PROCESSED' } });
    this.realtime.emit('distributed.message.created', { ...message, receivedTimestamp });
    return { message, sentTimestamp, receivedTimestamp };
  }

  list() { return this.prisma.distributedMessage.findMany({ orderBy: { createdAt: 'asc' } }); }
  async byId(id: string) {
    const msg = await this.prisma.distributedMessage.findUnique({ where: { id } });
    if (!msg) throw new NotFoundException(`Mensaje ${id} no encontrado`);
    return msg;
  }
}
