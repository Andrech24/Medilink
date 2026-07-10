import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LamportService } from '../lamport/lamport.service';
import { RealtimeGateway } from '../websocket/realtime.gateway';
import { compareByLamport } from '../common/node-priority';

@Injectable()
export class EventsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly lamport: LamportService,
    private readonly realtime: RealtimeGateway,
  ) {}

  async record(nodeCode: string, eventType: string, payload: Record<string, unknown> = {}) {
    const ts = await this.lamport.tick(nodeCode);
    const code = `${nodeCode}-TS${ts}-${eventType}`;
    const event = await this.prisma.distributedEvent.create({
      data: { code, nodeId: nodeCode, lamportTimestamp: ts, eventType, payload: payload as object },
    });
    this.realtime.emit('distributed.event.created', event);
    return event;
  }

  list() { return this.prisma.distributedEvent.findMany({ orderBy: { createdAt: 'asc' } }); }

  async causalOrder() {
    const events = await this.prisma.distributedEvent.findMany();
    return events.sort((a, b) => compareByLamport(
      { lamportTimestamp: a.lamportTimestamp, nodeCode: a.nodeId },
      { lamportTimestamp: b.lamportTimestamp, nodeCode: b.nodeId },
    ));
  }

  byNode(nodeCode: string) {
    return this.prisma.distributedEvent.findMany({ where: { nodeId: nodeCode }, orderBy: { lamportTimestamp: 'asc' } });
  }
}
