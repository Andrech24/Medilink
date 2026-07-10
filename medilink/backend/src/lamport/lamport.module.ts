import { Global, Module } from '@nestjs/common';
import { LamportService } from './lamport.service';
import { LamportController } from './lamport.controller';

@Global()
@Module({
  controllers: [LamportController],
  providers: [LamportService],
  exports: [LamportService],
})
export class LamportModule {}
