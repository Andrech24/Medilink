import { Module } from '@nestjs/common';
import { HospitalsService } from './hospitals.service';
import { HospitalsController } from './hospitals.controller';
import { ResourcesModule } from '../resources/resources.module';

@Module({ imports: [ResourcesModule], controllers: [HospitalsController], providers: [HospitalsService], exports: [HospitalsService] })
export class HospitalsModule {}
