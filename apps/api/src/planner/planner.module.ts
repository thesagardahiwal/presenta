import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { PlannerProcessor } from './planner.processor';
import { PlannerService } from './planner.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [
    PrismaModule,
    BullModule.registerQueue({
      name: 'presentations_queue',
    }),
    BullModule.registerQueue({
      name: 'writer_queue',
    }),
  ],
  providers: [PlannerProcessor, PlannerService],
  exports: [BullModule], // export so PresentationsController can dispatch jobs
})
export class PlannerModule {}
