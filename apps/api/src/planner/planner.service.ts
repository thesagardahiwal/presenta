import { Injectable, Logger } from '@nestjs/common';
import { GoogleGenerativeAI, SchemaType, Schema } from '@google/generative-ai';
import { PrismaService } from '../prisma/prisma.service';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';

const presentationSchema: Schema = {
  type: SchemaType.OBJECT,
  properties: {
    slides: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          title: {
            type: SchemaType.STRING,
            description: 'The concise title of the slide',
          },
          intent: {
            type: SchemaType.STRING,
            description:
              'What this slide should cover. A short 1-sentence prompt for the writer agent.',
          },
        },
        required: ['title', 'intent'],
      },
    },
  },
  required: ['slides'],
};

@Injectable()
export class PlannerService {
  private readonly logger = new Logger(PlannerService.name);
  private genAI = new GoogleGenerativeAI(process.env.GEMINI_API || '');

  constructor(
    private readonly prisma: PrismaService,
    @InjectQueue('writer_queue') private writerQueue: Queue,
  ) {}

  async generatePresentationStructure(presentationId: string) {
    this.logger.log(`Generating structure for presentation: ${presentationId}`);

    const presentation = await this.prisma.presentation.findUnique({
      where: { id: presentationId },
    });

    if (!presentation) {
      throw new Error(`Presentation not found: ${presentationId}`);
    }

    try {
      const prompt = `
        Create a presentation structure for the following topic: "${presentation.title}".
        Topic/Additional Context: ${presentation.topic || 'None provided'}
        Target Audience: ${presentation.audience || 'General Audience'}
        Purpose/Type: ${presentation.presentationType || 'General Presentation'}
        
        Generate a logical flow of slides (e.g., Intro, Problem, Solution, Conclusion). For each slide, provide a concise title and a short "intent" describing what the Writer Agent should write about on this slide.
      `;

      const model = this.genAI.getGenerativeModel({
        model: 'gemini-3.5-flash',
        systemInstruction:
          'You are an expert presentation designer and AI Planner Agent. Your job is to create high-quality presentation outlines.',
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema: presentationSchema,
        },
      });

      const result = await model.generateContent(prompt);
      const responseText = result.response.text();

      if (!responseText) {
        throw new Error('Empty response from Gemini');
      }

      const parsedResponse = JSON.parse(responseText) as {
        slides: { title: string; intent: string }[];
      };

      // Save the generated slides to the database with empty content
      const slideCreates = parsedResponse.slides.map((slide, index) => ({
        presentationId: presentation.id,
        order: index,
        title: slide.title,
        content: JSON.stringify({
          intent: slide.intent,
          text: 'Writing in progress...',
        }),
        status: 'GENERATING' as const,
      }));

      // Create slides and get their IDs back
      // Prisma createMany does not return IDs in all DBs, so we do a transaction
      const createdSlides = await this.prisma.$transaction(
        slideCreates.map((data) => this.prisma.slide.create({ data })),
      );

      // Queue Writer Jobs for each slide
      const jobs = createdSlides.map((slide) => ({
        name: 'write-slide',
        data: {
          slideId: slide.id,
          intent: JSON.parse(slide.content as string).intent,
          presentationTitle: presentation.title,
        },
      }));
      await this.writerQueue.addBulk(jobs);

      // Update presentation status
      await this.prisma.presentation.update({
        where: { id: presentation.id },
        data: { status: 'GENERATING' },
      });

      this.logger.log(
        `Successfully generated ${createdSlides.length} slides for presentation ${presentationId} and queued Writer jobs.`,
      );
    } catch (error) {
      this.logger.error(`Failed to generate presentation structure: ${error}`);
      // Mark presentation as failed
      await this.prisma.presentation.update({
        where: { id: presentation.id },
        data: { status: 'FAILED' },
      });
      throw error;
    }
  }
}
