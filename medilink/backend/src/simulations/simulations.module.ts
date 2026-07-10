import { Module } from '@nestjs/common';
import { SimulationsService } from './simulations.service';
import { SimulationsController } from './simulations.controller';
import { EmergenciesModule } from '../emergencies/emergencies.module';
import { AmbulancesModule } from '../ambulances/ambulances.module';
import { PatientsModule } from '../patients/patients.module';
import { ResourcesModule } from '../resources/resources.module';
import { NodesModule } from '../nodes/nodes.module';

@Module({ imports: [EmergenciesModule, AmbulancesModule, PatientsModule, ResourcesModule, NodesModule], controllers: [SimulationsController], providers: [SimulationsService] })
export class SimulationsModule {}
