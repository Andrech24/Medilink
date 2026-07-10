import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ResourcesService } from './resources.service';
import { RequestResourceDto } from './dto/request-resource.dto';

@ApiTags('recursos')
@Controller('recursos')
export class ResourcesController {
  constructor(private readonly resources: ResourcesService) {}
  @Get() list() { return this.resources.list(); }
  @Get('solicitudes') listRequests() { return this.resources.listRequests(); }
  @Post('solicitar') @ApiOperation({ summary: 'REQUEST de recurso' }) request(@Body() dto: RequestResourceDto) { return this.resources.requestResource(dto); }
  @Post(':id/arbitrar') arbitrate(@Param('id') id: string) { return this.resources.arbitrate(id); }
  @Patch(':id/liberar') release(@Param('id') id: string) { return this.resources.release(id); }
  @Patch('solicitudes/:id/rechazar') reject(@Param('id') id: string) { return this.resources.reject(id); }
}
