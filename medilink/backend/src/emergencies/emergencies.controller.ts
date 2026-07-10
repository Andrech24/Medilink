import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiOperation, ApiProperty, ApiTags } from '@nestjs/swagger';
import { IsIn, IsString } from 'class-validator';
import { EmergenciesService } from './emergencies.service';
import { CreateEmergencyDto } from './dto/create-emergency.dto';

class UpdateEmergencyStatusDto { @ApiProperty({ enum: ['CREADA','ASIGNADA','EN_CURSO','EN_TRASLADO','EN_HOSPITAL','FINALIZADA','CANCELADA'] }) @IsIn(['CREADA','ASIGNADA','EN_CURSO','EN_TRASLADO','EN_HOSPITAL','FINALIZADA','CANCELADA']) status: 'CREADA'|'ASIGNADA'|'EN_CURSO'|'EN_TRASLADO'|'EN_HOSPITAL'|'FINALIZADA'|'CANCELADA'; }
class AssignAmbulanceDto { @ApiProperty({ example: 'AMB-UIO-042' }) @IsString() ambulanceNodeCode: string; }

@ApiTags('emergencias')
@Controller('emergencias')
export class EmergenciesController {
  constructor(private readonly emergencies: EmergenciesService) {}
  @Post('crear') @ApiOperation({ summary: 'Crea emergencia' }) create(@Body() dto: CreateEmergencyDto) { return this.emergencies.create(dto); }
  @Get() list() { return this.emergencies.list(); }
  @Get(':id') byId(@Param('id') id: string) { return this.emergencies.byId(id); }
  @Patch(':id/estado') updateStatus(@Param('id') id: string, @Body() dto: UpdateEmergencyStatusDto) { return this.emergencies.updateStatus(id, dto.status); }
  @Post(':id/asignar-ambulancia') assignAmbulance(@Param('id') id: string, @Body() dto: AssignAmbulanceDto) { return this.emergencies.assignAmbulance(id, dto.ambulanceNodeCode); }
}
