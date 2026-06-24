import { z } from 'zod';

export const CreatePresentationSchema = z.object({
  title: z.string().min(1, "Title is required"),
  topic: z.string().optional(),
  audience: z.string().optional(),
  purpose: z.string().optional(),
  presentationType: z.string().optional(),
});

export type CreatePresentationDto = z.infer<typeof CreatePresentationSchema>;
