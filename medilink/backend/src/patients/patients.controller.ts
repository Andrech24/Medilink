import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { PatientsService } from './patients.service';
import { CreatePatientDto } from './dto/create-patient.dto';
import { AddVitalsDto } from './dto/add-vitals.dto';

@ApiTags('pacientes')
@Controller('pacientes')
export class PatientsController {
  constructor(private readonly patients: PatientsService) {}
  @Get() list() { return this.patients.list(); }
  @Post() create(@Body() dto: CreatePatientDto) { return this.patients.create(dto); }
  @Get(':cedula') findByCedula(@Param('cedula') cedula: string) { return this.patients.findByCedula(cedula); }
  @Patch(':id/signos-vitales') @ApiOperation({ summary: 'Registra signos vitales' }) addVitals(@Param('id') id: string, @Body() dto: AddVitalsDto) { return this.patients.addVitals(id, dto); }
  @Get(':id/historial') history(@Param('id') id: string) { return this.patients.history(id); }
}
