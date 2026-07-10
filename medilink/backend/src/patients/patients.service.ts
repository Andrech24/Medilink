import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EventsService } from '../events/events.service';
import { MessagesService } from '../messages/messages.service';
import { RealtimeGateway } from '../websocket/realtime.gateway';
import { CreatePatientDto } from './dto/create-patient.dto';
import { AddVitalsDto } from './dto/add-vitals.dto';

@Injectable()
export class PatientsService {
  constructor(private readonly prisma: PrismaService, private readonly events: EventsService, private readonly messages: MessagesService, private readonly realtime: RealtimeGateway) {}
  list() { return this.prisma.patient.findMany({ orderBy: { fullName: 'asc' } }); }
  create(dto: CreatePatientDto) { return this.prisma.patient.create({ data: { ...dto } }); }
  async findByCedula(cedula: string) { const p = await this.prisma.patient.findUnique({ where: { cedula }, include: { vitals: { orderBy: { lamportTimestamp: 'asc' } } } }); if (!p) throw new NotFoundException(`Paciente ${cedula} no encontrado`); return p; }
  async byId(id: string) { const p = await this.prisma.patient.findUnique({ where: { id } }); if (!p) throw new NotFoundException(`Paciente ${id} no encontrado`); return p; }
  async addVitals(patientId: string, dto: AddVitalsDto) {
    const patient = await this.byId(patientId);
    const emergency = await this.prisma.emergency.findUnique({ where: { id: dto.emergencyId }, include: { hospital: true } });
    if (!emergency) throw new NotFoundException(`Emergencia ${dto.emergencyId} no encontrada`);
    const destination = emergency.hospital?.nodeCode ?? emergency.operatorNodeId;
    const { sentTimestamp } = await this.messages.send(dto.paramedicNodeCode, destination, 'PUSH_SIGNOS', { paciente: patient.fullName, cedula: patient.cedula, heartRate: dto.heartRate, bloodPressure: dto.bloodPressure, oxygenSaturation: dto.oxygenSaturation, temperature: dto.temperature });
    const vitals = await this.prisma.vitalSigns.create({ data: { patientId, emergencyId: dto.emergencyId, paramedicNodeId: dto.paramedicNodeCode, heartRate: dto.heartRate, bloodPressure: dto.bloodPressure, oxygenSaturation: dto.oxygenSaturation, temperature: dto.temperature, notes: dto.notes ?? '', lamportTimestamp: sentTimestamp } });
    await this.events.record(dto.paramedicNodeCode, 'EVT_PARAMEDICO_ACTUALIZA_SIGNOS', { paciente: patient.fullName, emergencia: emergency.code, destino: destination });
    const estado = dto.oxygenSaturation < 90 || dto.heartRate > 120 ? 'CRITICO' : 'ESTABLE';
    await this.prisma.patient.update({ where: { id: patientId }, data: { currentStatus: estado } });
    this.realtime.emit('patient.vitals.updated', { ...vitals, paciente: patient.fullName });
    return vitals;
  }
  async history(id: string) { const p = await this.prisma.patient.findUnique({ where: { id }, include: { vitals: { orderBy: { lamportTimestamp: 'asc' } }, emergencies: { orderBy: { createdAt: 'desc' } } } }); if (!p) throw new NotFoundException(`Paciente ${id} no encontrado`); return p; }
}
