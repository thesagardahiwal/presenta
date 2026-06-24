import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { BullModule } from '@nestjs/bullmq';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { PresentationsModule } from './presentations/presentations.module';
import { PlannerModule } from './planner/planner.module';
import { WriterModule } from './writer/writer.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '../../.env',
    }),
    PrismaModule, 
    PresentationsModule,
    BullModule.forRoot({
      connection: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379', 10),
      },
    }),
    PlannerModule,
    WriterModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
// Trigger reload
