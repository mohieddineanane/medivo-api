import { Module } from '@nestjs/common';
import { CabinetsService } from './cabinets.service';
import { CabinetsController } from './cabinets.controller';

@Module({
  providers: [CabinetsService],
  controllers: [CabinetsController],
  exports: [CabinetsService],
})
export class CabinetsModule {}
