import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Request } from 'express';
import { createClerkClient } from '@clerk/clerk-sdk-node';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    clerkId: string;
  };
}

@Injectable()
export class ClerkAuthGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    
    const token = request.headers.authorization?.split(' ')[1];
    if (!token) throw new UnauthorizedException('No token provided');

    // Create client dynamically to ensure process.env.CLERK_SECRET_KEY is loaded by ConfigModule
    const clerkClient = createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY });

    try {
      const payload = await clerkClient.verifyToken(token);
      request.user = { 
        id: 'mock-db-id', // Usually fetched from DB based on clerkId
        clerkId: payload.sub 
      };
      return true;
    } catch (err) {
      console.error('Clerk Auth Error:', err);
      throw new UnauthorizedException('Invalid token');
    }
  }
}
