import { Injectable, Logger } from '@nestjs/common';
import { GoogleGenerativeAI, SchemaType, Schema } from '@google/generative-ai';
import { PrismaService } from '../prisma/prisma.service';

const slideContentSchema: Schema = {
  type: SchemaType.OBJECT,
  properties: {
    content: {
      type: SchemaType.STRING,
      description:
        'The detailed content for the slide. Use markdown formatting like bullet points, bold text, or short paragraphs. Keep it punchy and engaging.',
    },
    speakerNotes: {
      type: SchemaType.STRING,
      description:
        'The script or speaker notes for the presenter to say while this slide is on screen.',
    },
  },
  required: ['content', 'speakerNotes'],
};

@Injectable()
export class WriterService {
  private readonly logger = new Logger(WriterService.name);
  private genAI = new GoogleGenerativeAI(process.env.GEMINI_API || '');

  constructor(private readonly prisma: PrismaService) {}

  async writeSlideContent(
    slideId: string,
    intent: string,
    presentationTitle: string,
  ) {
    this.logger.log(`Writing content for slide: ${slideId}`);

    const slide = await this.prisma.slide.findUnique({
      where: { id: slideId },
      include: { presentation: true },
    });

    if (!slide) {
      throw new Error(`Slide not found: ${slideId}`);
    }

    try {
      const prompt = `
        You are an expert Presentation Writer.
        Presentation Title: "${presentationTitle}"
        Presentation Topic: "${slide.presentation.topic || 'None'}"
        Audience: "${slide.presentation.audience || 'General'}"
        
        Slide Title: "${slide.title}"
        Intent / Instruction for this slide: "${intent}"
        
        Write the actual content for this slide. It should be concise, professional, and visually structured (use bullet points or short text).
        Also write the speaker notes (what the presenter should actually say to the audience).
      `;

      const model = this.genAI.getGenerativeModel({
        model: 'gemini-3.5-flash',
        systemInstruction: 'You are an expert slide writer and speech writer.',
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema: slideContentSchema,
        },
      });

      const result = await model.generateContent(prompt);
      const responseText = result.response.text();

      if (!responseText) {
        throw new Error('Empty response from Gemini');
      }

      const parsedResponse = JSON.parse(responseText) as {
        content: string;
        speakerNotes: string;
      };

      // Update slide with generated content
      await this.prisma.slide.update({
        where: { id: slideId },
        data: {
          content: JSON.stringify({ intent, text: parsedResponse.content }),
          notes: parsedResponse.speakerNotes,
          status: 'COMPLETED',
        },
      });

      this.logger.log(`Successfully wrote content for slide ${slideId}`);
    } catch (error) {
      this.logger.error(
        `Failed to write content for slide ${slideId}: ${error}`,
      );
      await this.prisma.slide.update({
        where: { id: slideId },
        data: { status: 'FAILED' },
      });
      throw error;
    }
  }
}
