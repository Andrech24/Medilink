import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { HospitalsService } from './hospitals.service';
import { RequestResourceDto } from '../resources/dto/request-resource.dto';

@ApiTags('hospitales')
@Controller('hospitales')
export class HospitalsController {
  constructor(private readonly hospitals: HospitalsService) {}
  @Get() list() { return this.hospitals.list(); }
  @Get('camas') camas() { return this.hospitals.camas(); }
  @Get(':id/recursos') resources(@Param('id') id: string) { return this.hospitals.resourcesByHospital(id); }
  @Post(':id/solicitar-recurso') @ApiOperation({ summary: 'Solicita recurso desde ruta de hospital' }) request(@Param('id') id: string, @Body() dto: RequestResourceDto) { return this.hospitals.requestResource(id, dto); }
  @Patch('recursos/:id/liberar') @ApiOperation({ summary: 'Libera recurso hospitalario desde ruta de hospitales' }) release(@Param('id') id: string) { return this.hospitals.releaseResource(id); }
}
