import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { PresentationsService } from './presentations.service';
import { PresentationsController } from './presentations.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [
    PrismaModule,
    BullModule.registerQueue({
      name: 'presentations_queue',
    }),
  ],
  controllers: [PresentationsController],
  providers: [PresentationsService],
})
export class PresentationsModule {}
