import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';

@Injectable()
export class PresentationsService {
  constructor(
    private readonly prisma: PrismaService,
    @InjectQueue('presentations_queue') private presentationsQueue: Queue,
  ) {}

  async create(userId: string, data: { title: string, topic?: string, audience?: string, purpose?: string, presentationType?: string }) {
    // Ensure the user exists or create a mock user for the clerkId if it doesn't exist yet
    // In production, sync users via Clerk Webhooks. For MVP, upsert it here:
    const user = await this.prisma.user.upsert({
      where: { clerkId: userId },
      update: {},
      create: { clerkId: userId, email: `${userId}@example.com` }, // mock email
    });

    const presentation = await this.prisma.presentation.create({
      data: {
        userId: user.id,
        title: data.title,
        topic: data.topic,
        audience: data.audience,
        purpose: data.purpose,
        presentationType: data.presentationType,
        status: 'DRAFT',
      },
    });

    // Dispatch background job to AI Planner
    await this.presentationsQueue.add('plan-presentation', {
      presentationId: presentation.id,
    });

    return presentation;
  }

  async findAll(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { clerkId: userId } });
    if (!user) return [];

    return this.prisma.presentation.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async findOne(userId: string, id: string) {
    const user = await this.prisma.user.findUnique({ where: { clerkId: userId } });
    if (!user) throw new NotFoundException('User not found');

    const presentation = await this.prisma.presentation.findFirst({
      where: { id, userId: user.id },
      include: { slides: { orderBy: { order: 'asc' } } },
    });

    if (!presentation) {
      throw new NotFoundException(`Presentation with ID ${id} not found`);
    }
    return presentation;
  }

  async remove(userId: string, id: string) {
    const presentation = await this.findOne(userId, id);
    return this.prisma.presentation.delete({
      where: { id: presentation.id },
    });
  }
}
