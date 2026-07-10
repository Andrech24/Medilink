import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EventsService } from '../events/events.service';
import { MessagesService } from '../messages/messages.service';
import { RealtimeGateway } from '../websocket/realtime.gateway';
import { CreateEmergencyDto } from './dto/create-emergency.dto';

const DEFAULT_OPERATOR = 'OP911-UIO-001';

@Injectable()
export class EmergenciesService {
  constructor(private readonly prisma: PrismaService, private readonly events: EventsService, private readonly messages: MessagesService, private readonly realtime: RealtimeGateway) {}
  list() { return this.prisma.emergency.findMany({ include: { patient: true, hospital: true }, orderBy: { createdAt: 'desc' } }); }
  async byId(id: string) { const e = await this.prisma.emergency.findUnique({ where: { id }, include: { patient: true, hospital: true, vitals: { orderBy: { lamportTimestamp: 'asc' } }, requests: { include: { resource: true } } } }); if (!e) throw new NotFoundException(`Emergencia ${id} no encontrada`); return e; }
  async create(dto: CreateEmergencyDto) {
    const operator = dto.operatorNodeCode ?? DEFAULT_OPERATOR;
    let patientId: string | null = dto.patientId ?? null;
    if (!patientId && dto.cedula) { const found = await this.prisma.patient.findUnique({ where: { cedula: dto.cedula } }); if (!found) throw new NotFoundException(`Paciente con cedula ${dto.cedula} no existe`); patientId = found.id; }
    if (!patientId && dto.patient) { const created = await this.prisma.patient.upsert({ where: { cedula: dto.patient.cedula }, update: {}, create: { ...dto.patient } }); patientId = created.id; }
    await this.events.record(operator, 'EVT_LLAMADA_RECIBIDA', { ubicacion: dto.location, tipo: dto.type });
    const count = await this.prisma.emergency.count(); const code = `EMG-${String(count + 1).padStart(3, '0')}`;
    const emergency = await this.prisma.emergency.create({ data: { code, patientId, operatorNodeId: operator, type: dto.type, priority: dto.priority, status: 'CREADA', location: dto.location, description: dto.description ?? '' }, include: { patient: true } });
    await this.events.record(operator, 'EVT_EMERGENCIA_CREADA', { emergencia: code, prioridad: dto.priority });
    this.realtime.emit('emergency.created', emergency); return emergency;
  }
  async assignAmbulance(id: string, ambulanceNodeCode: string) {
    const emergency = await this.byId(id); const ambulance = await this.prisma.ambulance.findUnique({ where: { nodeCode: ambulanceNodeCode } });
    if (!ambulance) throw new NotFoundException(`Ambulancia ${ambulanceNodeCode} no existe`);
    if (emergency.status !== 'CREADA') throw new BadRequestException(`La emergencia ${emergency.code} ya fue asignada`);
    await this.messages.send(emergency.operatorNodeId, ambulanceNodeCode, 'REQUEST_DESPACHO', { emergencia: emergency.code, ubicacion: emergency.location, prioridad: emergency.priority });
    const updated = await this.prisma.emergency.update({ where: { id }, data: { ambulanceNodeId: ambulanceNodeCode, status: 'ASIGNADA' }, include: { patient: true } });
    await this.prisma.ambulance.update({ where: { nodeCode: ambulanceNodeCode }, data: { status: 'DESPACHADA' } });
    await this.events.record(emergency.operatorNodeId, 'EVT_DESPACHO_ASIGNADO', { emergencia: emergency.code, ambulancia: ambulanceNodeCode });
    this.realtime.emit('emergency.updated', updated); return updated;
  }
  async updateStatus(id: string, status: 'CREADA' | 'ASIGNADA' | 'EN_CURSO' | 'EN_TRASLADO' | 'EN_HOSPITAL' | 'FINALIZADA' | 'CANCELADA') {
    const emergency = await this.byId(id);
    const updated = await this.prisma.emergency.update({ where: { id }, data: { status }, include: { patient: true, hospital: true } });
    const hospitalNode = updated.hospital?.nodeCode; const ambulanceNode = updated.ambulanceNodeId;
    if (status === 'EN_TRASLADO' && ambulanceNode) await this.events.record(ambulanceNode, 'EVT_PACIENTE_EN_CAMINO', { emergencia: updated.code, hospital: hospitalNode ?? 'por definir' });
    if (status === 'EN_HOSPITAL') { if (hospitalNode) await this.events.record(hospitalNode, 'EVT_PACIENTE_RECIBIDO', { emergencia: updated.code }); await this.prisma.hospitalResource.updateMany({ where: { currentEmergencyId: id, status: 'RESERVADO' }, data: { status: 'OCUPADO' } }); }
    if (status === 'FINALIZADA' || status === 'CANCELADA') {
      const resources = await this.prisma.hospitalResource.findMany({ where: { currentEmergencyId: id }, include: { hospital: true } });
      for (const resource of resources) { await this.prisma.hospitalResource.update({ where: { id: resource.id }, data: { status: 'DISPONIBLE', currentEmergencyId: null } }); await this.prisma.resourceRequest.updateMany({ where: { resourceId: resource.id, status: 'GRANTED' }, data: { status: 'RELEASED' } }); await this.events.record(resource.hospital.nodeCode, 'EVT_RECURSO_LIBERADO', { recurso: resource.code, motivo: `Emergencia ${updated.code} ${status.toLowerCase()}` }); this.realtime.emit('resource.released', { recurso: resource.code }); }
      if (ambulanceNode) { const paraNode = ambulanceNode.replace('AMB-', 'PARA-'); await this.prisma.node.updateMany({ where: { code: { in: [ambulanceNode, paraNode] } }, data: { status: 'LIBERADO' } }); await this.prisma.ambulance.update({ where: { nodeCode: ambulanceNode }, data: { status: 'DISPONIBLE' } }); this.realtime.emit('node.status.changed', { codes: [ambulanceNode, paraNode] }); }
    }
    this.realtime.emit('emergency.updated', updated); return updated;
  }
}
