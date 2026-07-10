import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EventsService } from '../events/events.service';
import { MessagesService } from '../messages/messages.service';
import { RealtimeGateway } from '../websocket/realtime.gateway';

@Injectable()
export class AmbulancesService {
  constructor(private readonly prisma: PrismaService, private readonly events: EventsService, private readonly messages: MessagesService, private readonly realtime: RealtimeGateway) {}

  async list() {
    const ambulances = await this.prisma.ambulance.findMany({ orderBy: { nodeCode: 'asc' } });
    const nodes = await this.prisma.node.findMany({ where: { code: { in: ambulances.map(a => a.nodeCode) } } });
    return ambulances.map(a => ({ ...a, node: nodes.find(n => n.code === a.nodeCode) ?? null }));
  }
  async byNodeCode(nodeCode: string) { const a = await this.prisma.ambulance.findUnique({ where: { nodeCode } }); if (!a) throw new NotFoundException(`Ambulancia ${nodeCode} no encontrada`); return a; }
  async updateLocation(nodeCode: string, lat: number, lng: number) { await this.byNodeCode(nodeCode); const updated = await this.prisma.ambulance.update({ where: { nodeCode }, data: { lat, lng } }); this.realtime.emit('ambulance.location.updated', updated); return updated; }
  async updateStatus(nodeCode: string, status: string) { await this.byNodeCode(nodeCode); const updated = await this.prisma.ambulance.update({ where: { nodeCode }, data: { status } }); this.realtime.emit('ambulance.location.updated', updated); return updated; }

  async acceptDispatch(nodeCode: string, emergencyId: string) {
    await this.byNodeCode(nodeCode);
    const emergency = await this.prisma.emergency.findUnique({ where: { id: emergencyId } });
    if (!emergency) throw new NotFoundException(`Emergencia ${emergencyId} no encontrada`);
    if (emergency.ambulanceNodeId !== nodeCode) throw new BadRequestException(`La emergencia ${emergency.code} no esta asignada a ${nodeCode}`);
    await this.messages.send(nodeCode, emergency.operatorNodeId, 'ACCEPT_DESPACHO', { emergencia: emergency.code });
    await this.events.record(nodeCode, 'EVT_DESPACHO_ACEPTADO', { emergencia: emergency.code });
    const paraNode = nodeCode.replace('AMB-', 'PARA-');
    await this.prisma.node.updateMany({ where: { code: { in: [nodeCode, paraNode] } }, data: { status: 'EN_EMERGENCIA' } });
    await this.prisma.ambulance.update({ where: { nodeCode }, data: { status: 'EN_EMERGENCIA' } });
    const updated = await this.prisma.emergency.update({ where: { id: emergencyId }, data: { status: 'EN_CURSO' }, include: { patient: true } });
    this.realtime.emit('emergency.updated', updated); this.realtime.emit('node.status.changed', { codes: [nodeCode, paraNode] }); return updated;
  }
}
