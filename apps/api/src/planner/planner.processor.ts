import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Logger } from '@nestjs/common';
import { PlannerService } from './planner.service';

@Processor('presentations_queue')
export class PlannerProcessor extends WorkerHost {
  private readonly logger = new Logger(PlannerProcessor.name);

  constructor(private readonly plannerService: PlannerService) {
    super();
  }

  async process(job: Job<{ presentationId: string }, any, string>): Promise<any> {
    this.logger.log(`Processing job ${job.id} of type ${job.name} with data ${JSON.stringify(job.data)}`);
    
    if (job.name === 'plan-presentation') {
      const { presentationId } = job.data;
      await this.plannerService.generatePresentationStructure(presentationId);
    }
  }
}
