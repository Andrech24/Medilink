import { Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { SimulationsService } from './simulations.service';

@ApiTags('simulaciones')
@Controller('simulaciones')
export class SimulationsController {
  constructor(private readonly simulations: SimulationsService) {}
  @Post('emergencia-completa') @ApiOperation({ summary: 'Ejecuta flujo completo de emergencia' }) emergencyComplete() { return this.simulations.emergencyComplete(); }
  @Post('concurrencia-camas') @ApiOperation({ summary: 'Dos ambulancias compiten por una cama UCI' }) bedConcurrency() { return this.simulations.bedConcurrency(); }
  @Post('fallo-coordinador') @ApiOperation({ summary: 'Falla coordinador y se elige nuevo lider' }) leaderFailure() { return this.simulations.leaderFailure(); }
}
