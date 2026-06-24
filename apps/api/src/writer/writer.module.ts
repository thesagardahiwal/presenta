import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { WriterService } from './writer.service';
import { WriterProcessor } from './writer.processor';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [
    PrismaModule,
    BullModule.registerQueue({
      name: 'writer_queue',
    }),
  ],
  providers: [WriterService, WriterProcessor],
})
export class WriterModule {}
