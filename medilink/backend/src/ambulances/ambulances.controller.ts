import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiOperation, ApiProperty, ApiTags } from '@nestjs/swagger';
import { IsNumber, IsString } from 'class-validator';
import { AmbulancesService } from './ambulances.service';

class UpdateLocationDto { @ApiProperty({ example: -0.1807 }) @IsNumber() lat: number; @ApiProperty({ example: -78.4678 }) @IsNumber() lng: number; }
class UpdateAmbulanceStatusDto { @ApiProperty({ example: 'DISPONIBLE' }) @IsString() status: string; }
class AcceptDispatchDto { @ApiProperty() @IsString() emergencyId: string; }

@ApiTags('ambulancias')
@Controller('ambulancias')
export class AmbulancesController {
  constructor(private readonly ambulances: AmbulancesService) {}
  @Get() list() { return this.ambulances.list(); }
  @Patch(':id/ubicacion') updateLocation(@Param('id') nodeCode: string, @Body() dto: UpdateLocationDto) { return this.ambulances.updateLocation(nodeCode, dto.lat, dto.lng); }
  @Patch(':id/estado') updateStatus(@Param('id') nodeCode: string, @Body() dto: UpdateAmbulanceStatusDto) { return this.ambulances.updateStatus(nodeCode, dto.status); }
  @Post(':id/aceptar-despacho') @ApiOperation({ summary: 'Acepta despacho' }) acceptDispatch(@Param('id') nodeCode: string, @Body() dto: AcceptDispatchDto) { return this.ambulances.acceptDispatch(nodeCode, dto.emergencyId); }
}
