import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EventsService } from '../events/events.service';
import { MessagesService } from '../messages/messages.service';
import { RealtimeGateway } from '../websocket/realtime.gateway';
import { nodePriority } from '../common/node-priority';

@Injectable()
export class NodesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly events: EventsService,
    private readonly messages: MessagesService,
    private readonly realtime: RealtimeGateway,
  ) {}

  list() { return this.prisma.node.findMany({ orderBy: { code: 'asc' } }); }

  async byCode(code: string) {
    const node = await this.prisma.node.findUnique({ where: { code } });
    if (!node) throw new NotFoundException(`Nodo ${code} no encontrado`);
    return node;
  }

  async updateStatus(code: string, status: 'DISPONIBLE' | 'EN_EMERGENCIA' | 'LIBERADO' | 'CAIDO') {
    await this.byCode(code);
    const node = await this.prisma.node.update({ where: { code }, data: { status } });
    this.realtime.emit('node.status.changed', node);
    return node;
  }

  async simulateFailure() {
    const leader = await this.prisma.node.findFirst({ where: { isLeader: true } });
    if (!leader) throw new BadRequestException('No existe un coordinador activo para derribar');
    const fallen = await this.prisma.node.update({ where: { code: leader.code }, data: { status: 'CAIDO', isLeader: false } });
    const event = await this.events.record(fallen.code, 'EVT_NODO_CAIDO', { mensaje: `El coordinador ${fallen.code} dejo de responder` });
    this.realtime.emit('node.status.changed', fallen);
    return { caido: fallen, evento: event };
  }

  async electLeader() {
    const candidates = await this.prisma.node.findMany({ where: { status: { not: 'CAIDO' } } });
    if (candidates.length === 0) throw new BadRequestException('No hay nodos activos para elegir lider');
    candidates.sort((a, b) => {
      const pa = nodePriority(a.code); const pb = nodePriority(b.code);
      if (pa !== pb) return pa - pb;
      return a.code.localeCompare(b.code);
    });
    const winner = candidates[0];
    await this.prisma.node.updateMany({ data: { isLeader: false } });
    const leader = await this.prisma.node.update({ where: { code: winner.code }, data: { isLeader: true } });
    const event = await this.events.record(leader.code, 'EVT_LIDER_ELEGIDO', { mensaje: `${leader.code} asume como coordinador`, criterio: 'OP911>HOSP>AMB>PARA>ESP y menor codigo' });
    const others = candidates.filter(c => c.code !== leader.code);
    for (const other of others) await this.messages.send(leader.code, other.code, 'LEADER_ELECTION', { nuevoLider: leader.code });
    this.realtime.emit('leader.elected', leader);
    return { lider: leader, evento: event, notificados: others.map(o => o.code) };
  }

  async heartbeat(nodeCode: string) {
    const leader = await this.prisma.node.findFirst({ where: { isLeader: true } });
    if (!leader) throw new BadRequestException('No hay coordinador: ejecute elegir-lider');
    if (leader.code === nodeCode) return { mensaje: `${nodeCode} es el coordinador actual` };
    return this.messages.send(nodeCode, leader.code, 'NODE_HEARTBEAT', { alive: true });
  }

  async restore(code: string) {
    await this.byCode(code);
    const node = await this.prisma.node.update({ where: { code }, data: { status: 'DISPONIBLE' } });
    this.realtime.emit('node.status.changed', node);
    return node;
  }
}
