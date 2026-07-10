import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EmergenciesService } from '../emergencies/emergencies.service';
import { AmbulancesService } from '../ambulances/ambulances.service';
import { PatientsService } from '../patients/patients.service';
import { ResourcesService } from '../resources/resources.service';
import { NodesService } from '../nodes/nodes.service';

@Injectable()
export class SimulationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly emergencies: EmergenciesService,
    private readonly ambulances: AmbulancesService,
    private readonly patients: PatientsService,
    private readonly resources: ResourcesService,
    private readonly nodes: NodesService,
  ) {}

  async emergencyComplete() {
    const patient = await this.prisma.patient.findFirst({ where: { cedula: '1712345678' } });
    const created = await this.emergencies.create({ type: 'INFARTO AGUDO', priority: 'CRITICA', location: 'Av. Amazonas y Naciones Unidas, Quito', description: 'Simulacion completa MediLink', cedula: patient?.cedula ?? '1712345678' });
    const assigned = await this.emergencies.assignAmbulance(created.id, 'AMB-UIO-042');
    const accepted = await this.ambulances.acceptDispatch('AMB-UIO-042', created.id);
    const vitals = await this.patients.addVitals(created.patientId!, { emergencyId: created.id, paramedicNodeCode: 'PARA-UIO-042', heartRate: 126, bloodPressure: '90/60', oxygenSaturation: 87, temperature: 36.7, notes: 'Paciente con dolor toracico y sudoracion' });
    const request = await this.resources.requestResource({ resourceCode: 'REC-CAMA_UCI-HNHU-012', requesterNodeCode: 'AMB-UIO-042', emergencyId: created.id, autoArbitrate: true });
    const inHospital = await this.emergencies.updateStatus(created.id, 'EN_HOSPITAL');
    return { pasos: ['emergencia_creada','ambulancia_asignada','despacho_aceptado','signos_actualizados','cama_solicitada_asignada','paciente_recibido'], created, assigned, accepted, vitals, request, inHospital };
  }

  async bedConcurrency() {
    const resource = await this.prisma.hospitalResource.findUnique({ where: { code: 'REC-CAMA_UCI-HNHU-013' } });
    if (!resource) throw new Error('Recurso de simulacion no encontrado');
    await this.prisma.resourceRequest.deleteMany({ where: { resourceId: resource.id } });
    await this.prisma.hospitalResource.update({ where: { id: resource.id }, data: { status: 'DISPONIBLE', currentEmergencyId: null } });
    await this.prisma.node.updateMany({ where: { code: { in: ['AMB-UIO-042','AMB-UIO-015','HOSP-UIO-HNHU'] } }, data: { lamportTime: 0 } });
    const req1 = await this.resources.requestResource({ resourceCode: resource.code, requesterNodeCode: 'AMB-UIO-042' });
    const req2 = await this.resources.requestResource({ resourceCode: resource.code, requesterNodeCode: 'AMB-UIO-015' });
    const arbitration = await this.resources.arbitrate(resource.code);
    return { escenario: 'Dos ambulancias solicitan la misma cama UCI con TS empatado', solicitudA: req1, solicitudB: req2, resultado: arbitration };
  }

  async leaderFailure() {
    const fallo = await this.nodes.simulateFailure();
    const eleccion = await this.nodes.electLeader();
    return { fallo, eleccion };
  }
}
