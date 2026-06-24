import { Controller, Get, Post, Body, Param, Delete, UseGuards, Req } from '@nestjs/common';
import { PresentationsService } from './presentations.service';
import { ClerkAuthGuard } from '../auth/clerk-auth.guard';
import type { AuthenticatedRequest } from '../auth/clerk-auth.guard';
import type { CreatePresentationDto } from '@presenta/shared-types';

@Controller('presentations')
@UseGuards(ClerkAuthGuard)
export class PresentationsController {
  constructor(private readonly presentationsService: PresentationsService) {}

  @Post()
  create(@Req() req: AuthenticatedRequest, @Body() createPresentationDto: CreatePresentationDto) {
    if (!req.user) throw new Error('User not found');
    return this.presentationsService.create(req.user.clerkId, createPresentationDto);
  }

  @Get()
  findAll(@Req() req: AuthenticatedRequest) {
    if (!req.user) throw new Error('User not found');
    return this.presentationsService.findAll(req.user.clerkId);
  }

  @Get(':id')
  findOne(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    if (!req.user) throw new Error('User not found');
    console.log(`[PresentationsController] findOne called with id: ${id}, user:`, req.user);
    return this.presentationsService.findOne(req.user.clerkId, id);
  }

  @Delete(':id')
  remove(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    if (!req.user) throw new Error('User not found');
    return this.presentationsService.remove(req.user.clerkId, id);
  }
}
