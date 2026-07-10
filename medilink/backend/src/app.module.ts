import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { WebsocketModule } from './websocket/websocket.module';
import { LamportModule } from './lamport/lamport.module';
import { EventsModule } from './events/events.module';
import { MessagesModule } from './messages/messages.module';
import { NodesModule } from './nodes/nodes.module';
import { PatientsModule } from './patients/patients.module';
import { EmergenciesModule } from './emergencies/emergencies.module';
import { AmbulancesModule } from './ambulances/ambulances.module';
import { HospitalsModule } from './hospitals/hospitals.module';
import { ResourcesModule } from './resources/resources.module';
import { SimulationsModule } from './simulations/simulations.module';
import { ArchitectureModule } from './architecture/architecture.module';

@Module({
  imports: [
    PrismaModule,
    WebsocketModule,
    LamportModule,
    EventsModule,
    MessagesModule,
    NodesModule,
    PatientsModule,
    EmergenciesModule,
    AmbulancesModule,
    HospitalsModule,
    ResourcesModule,
    SimulationsModule,
    ArchitectureModule,
  ],
})
export class AppModule {}
