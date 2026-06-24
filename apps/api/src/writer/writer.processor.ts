import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Logger } from '@nestjs/common';
import { WriterService } from './writer.service';

@Processor('writer_queue')
export class WriterProcessor extends WorkerHost {
  private readonly logger = new Logger(WriterProcessor.name);

  constructor(private readonly writerService: WriterService) {
    super();
  }

  async process(job: Job<{ slideId: string, intent: string, presentationTitle: string }, any, string>): Promise<any> {
    this.logger.log(`Processing job ${job.id} of type ${job.name} with data ${JSON.stringify(job.data)}`);
    
    if (job.name === 'write-slide') {
      const { slideId, intent, presentationTitle } = job.data;
      await this.writerService.writeSlideContent(slideId, intent, presentationTitle);
    }
  }
}
