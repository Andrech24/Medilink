import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ResourcesService } from '../resources/resources.service';
import { RequestResourceDto } from '../resources/dto/request-resource.dto';

@Injectable()
export class HospitalsService {
  constructor(private readonly prisma: PrismaService, private readonly resources: ResourcesService) {}
  list() { return this.prisma.hospital.findMany({ include: { resources: true }, orderBy: { code: 'asc' } }); }
  camas() { return this.prisma.hospitalResource.findMany({ where: { type: { in: ['CAMA_UCI','CAMA_NORMAL'] } }, include: { hospital: true }, orderBy: { code: 'asc' } }); }
  async resourcesByHospital(idOrCode: string) {
    const hospital = await this.prisma.hospital.findFirst({ where: { OR: [{ id: idOrCode }, { code: idOrCode }] }, include: { resources: true } });
    if (!hospital) throw new NotFoundException(`Hospital ${idOrCode} no encontrado`);
    return hospital;
  }
  async requestResource(_idOrCode: string, dto: RequestResourceDto) { return this.resources.requestResource(dto); }
  async releaseResource(idOrCode: string) { return this.resources.release(idOrCode); }
}
