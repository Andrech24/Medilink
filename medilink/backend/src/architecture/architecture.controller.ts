import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ArchitectureService } from './architecture.service';

@ApiTags('arquitectura')
@Controller('arquitectura')
export class ArchitectureController {
  constructor(private readonly architecture: ArchitectureService) {}

  @Get('distribuida')
  @ApiOperation({ summary: 'Evidencia tecnica de por que MediLink es un sistema distribuido' })
  distributedEvidence() {
    return this.architecture.distributedEvidence();
  }

  @Get('microservicios')
  @ApiOperation({ summary: 'Catalogo de microservicios logicos de MediLink' })
  microservices() {
    return this.architecture.microservices();
  }

  @Get('paralelismo')
  @ApiOperation({ summary: 'Escenarios de concurrencia y paralelismo aplicables a MediLink' })
  parallelism() {
    return this.architecture.parallelism();
  }

  @Get('cumplimiento')
  @ApiOperation({ summary: 'Matriz de cumplimiento contra caracteristicas de sistemas distribuidos' })
  compliance() {
    return this.architecture.compliance();
  }
}
