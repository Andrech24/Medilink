import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EventsService } from '../events/events.service';
import { MessagesService } from '../messages/messages.service';
import { RealtimeGateway } from '../websocket/realtime.gateway';
import { compareByLamport, nodePriority } from '../common/node-priority';
import { RequestResourceDto } from './dto/request-resource.dto';

const CAMA_TYPES = ['CAMA_UCI', 'CAMA_NORMAL'];
function requestMessageType(resourceType: string): string { if (CAMA_TYPES.includes(resourceType)) return 'REQUEST_CAMA'; if (resourceType === 'QUIROFANO') return 'REQUEST_QUIROFANO'; return 'REQUEST_ESPECIALISTA'; }
function replyMessageType(resourceType: string): string { return CAMA_TYPES.includes(resourceType) ? 'REPLY_CAMA' : 'REPLY_RECURSO'; }

@Injectable()
export class ResourcesService {
  constructor(private readonly prisma: PrismaService, private readonly events: EventsService, private readonly messages: MessagesService, private readonly realtime: RealtimeGateway) {}
  list() { return this.prisma.hospitalResource.findMany({ include: { hospital: true, requests: { orderBy: { createdAt: 'desc' }, take: 5 } }, orderBy: { code: 'asc' } }); }
  listRequests() { return this.prisma.resourceRequest.findMany({ include: { resource: { include: { hospital: true } } }, orderBy: { createdAt: 'desc' } }); }
  async findResource(codeOrId: string) { const r = await this.prisma.hospitalResource.findFirst({ where: { OR: [{ code: codeOrId }, { id: codeOrId }] }, include: { hospital: true } }); if (!r) throw new NotFoundException(`Recurso ${codeOrId} no encontrado`); return r; }

  async requestResource(dto: RequestResourceDto) {
    const resource = await this.findResource(dto.resourceCode);
    if (resource.status === 'FUERA_SERVICIO') throw new BadRequestException(`El recurso ${resource.code} esta FUERA_SERVICIO`);
    const hospitalNode = resource.hospital.nodeCode;
    const { sentTimestamp } = await this.messages.send(dto.requesterNodeCode, hospitalNode, requestMessageType(resource.type), { recurso: resource.code, emergencyId: dto.emergencyId ?? null });
    const request = await this.prisma.resourceRequest.create({ data: { resourceId: resource.id, emergencyId: dto.emergencyId ?? null, requesterNodeId: dto.requesterNodeCode, lamportTimestamp: sentTimestamp, status: 'PENDING' } });
    await this.events.record(dto.requesterNodeCode, 'EVT_SOLICITUD_RECURSO', { recurso: resource.code, timestamp: sentTimestamp });
    if (CAMA_TYPES.includes(resource.type)) await this.events.record(hospitalNode, 'EVT_CAMA_SOLICITADA', { recurso: resource.code, solicitante: dto.requesterNodeCode, timestamp: sentTimestamp });
    if (dto.emergencyId) {
      const emergency = await this.prisma.emergency.findUnique({ where: { id: dto.emergencyId } });
      if (emergency) {
        await this.prisma.emergency.update({ where: { id: emergency.id }, data: { hospitalId: resource.hospitalId, status: 'EN_TRASLADO' } });
        await this.events.record(hospitalNode, 'EVT_HOSPITAL_NOTIFICADO', { emergencia: emergency.code, recursoSolicitado: resource.code });
        await this.events.record(emergency.ambulanceNodeId ?? dto.requesterNodeCode, 'EVT_PACIENTE_EN_CAMINO', { emergencia: emergency.code, hospital: hospitalNode });
        this.realtime.emit('emergency.updated', { id: emergency.id });
      }
    }
    this.realtime.emit('resource.requested', { request, recurso: resource.code });
    if (dto.autoArbitrate) return { request, arbitration: await this.arbitrate(resource.id) };
    return { request };
  }

  async arbitrate(resourceCodeOrId: string) {
    const resource = await this.findResource(resourceCodeOrId); const hospitalNode = resource.hospital.nodeCode;
    const pendings = await this.prisma.resourceRequest.findMany({ where: { resourceId: resource.id, status: 'PENDING' } });
    if (pendings.length === 0) return { mensaje: 'No hay solicitudes pendientes', recurso: resource.code };
    if (resource.status !== 'DISPONIBLE' && resource.status !== 'LIBERADO') {
      await this.prisma.resourceRequest.updateMany({ where: { id: { in: pendings.map(p => p.id) } }, data: { status: 'WAITING', priorityReason: `Recurso ${resource.code} no disponible: en cola` } });
      return { mensaje: 'Recurso ocupado: solicitudes en cola', enCola: pendings.length };
    }
    const ordered = [...pendings].sort((a, b) => compareByLamport({ lamportTimestamp: a.lamportTimestamp, nodeCode: a.requesterNodeId }, { lamportTimestamp: b.lamportTimestamp, nodeCode: b.requesterNodeId }));
    const winner = ordered[0]; const losers = ordered.slice(1);
    let reason = `Menor timestamp Lamport (TS${winner.lamportTimestamp})`;
    if (losers.length > 0 && losers[0].lamportTimestamp === winner.lamportTimestamp) {
      const sameType = nodePriority(winner.requesterNodeId) === nodePriority(losers[0].requesterNodeId);
      reason = sameType ? `Empate en TS${winner.lamportTimestamp}: gana ${winner.requesterNodeId} por menor ID de nodo` : `Empate en TS${winner.lamportTimestamp}: gana ${winner.requesterNodeId} por mayor jerarquia`;
    }
    const grantedRequest = await this.prisma.resourceRequest.update({ where: { id: winner.id }, data: { status: 'GRANTED', priorityReason: reason } });
    for (const loser of losers) await this.prisma.resourceRequest.update({ where: { id: loser.id }, data: { status: 'WAITING', priorityReason: `En cola: TS${loser.lamportTimestamp} pierde frente a TS${winner.lamportTimestamp}` } });
    const updatedResource = await this.prisma.hospitalResource.update({ where: { id: resource.id }, data: { status: 'RESERVADO', currentEmergencyId: winner.emergencyId } });
    await this.messages.send(hospitalNode, winner.requesterNodeId, replyMessageType(resource.type), { recurso: resource.code, granted: true, razon: reason });
    if (CAMA_TYPES.includes(resource.type)) await this.events.record(hospitalNode, 'EVT_CAMA_ASIGNADA', { recurso: resource.code, asignadaA: winner.requesterNodeId, razon: reason });
    this.realtime.emit('resource.assigned', { recurso: updatedResource, ganador: grantedRequest, enEspera: losers.length });
    return { recurso: updatedResource.code, ganador: { ...grantedRequest, priorityReason: reason }, enEspera: losers.map(l => ({ solicitante: l.requesterNodeId, lamportTimestamp: l.lamportTimestamp })), criterio: '(T_A < T_B) OR (T_A == T_B AND ID_A < ID_B)' };
  }

  async release(resourceCodeOrId: string) {
    const resource = await this.findResource(resourceCodeOrId); const hospitalNode = resource.hospital.nodeCode;
    const granted = await this.prisma.resourceRequest.findFirst({ where: { resourceId: resource.id, status: 'GRANTED' }, orderBy: { createdAt: 'desc' } });
    if (granted) await this.prisma.resourceRequest.update({ where: { id: granted.id }, data: { status: 'RELEASED' } });
    await this.messages.send(hospitalNode, granted?.requesterNodeId ?? 'OP911-UIO-001', 'RELEASE_RECURSO', { recurso: resource.code });
    await this.events.record(hospitalNode, 'EVT_RECURSO_LIBERADO', { recurso: resource.code });
    await this.prisma.hospitalResource.update({ where: { id: resource.id }, data: { status: 'DISPONIBLE', currentEmergencyId: null } });
    this.realtime.emit('resource.released', { recurso: resource.code });
    const nextInQueue = await this.prisma.resourceRequest.findMany({ where: { resourceId: resource.id, status: 'WAITING' } });
    if (nextInQueue.length > 0) { await this.prisma.resourceRequest.updateMany({ where: { id: { in: nextInQueue.map(n => n.id) } }, data: { status: 'PENDING' } }); return { liberado: resource.code, siguienteEnCola: await this.arbitrate(resource.id) }; }
    return { liberado: resource.code, siguienteEnCola: null };
  }
  async reject(requestId: string) {
    const request = await this.prisma.resourceRequest.findUnique({ where: { id: requestId }, include: { resource: { include: { hospital: true } } } }); if (!request) throw new NotFoundException(`Solicitud ${requestId} no encontrada`);
    const updated = await this.prisma.resourceRequest.update({ where: { id: requestId }, data: { status: 'REJECTED', priorityReason: 'Rechazada por el hospital' } });
    await this.messages.send(request.resource.hospital.nodeCode, request.requesterNodeId, replyMessageType(request.resource.type), { recurso: request.resource.code, granted: false });
    this.realtime.emit('resource.requested', { rechazada: updated.id }); return updated;
  }
}
