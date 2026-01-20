import { z } from 'zod';

export const PrioritySchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1, 'Priority label is required'),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid color format'),
  order: z.number().int().min(0),
});

export const PriorityCreateSchema = PrioritySchema.omit({ id: true, order: true });
export const PriorityUpdateSchema = PrioritySchema.partial().required({ id: true });

export type PrioritySchemaType = z.infer<typeof PrioritySchema>;
export type PriorityCreateSchemaType = z.infer<typeof PriorityCreateSchema>;
export type PriorityUpdateSchemaType = z.infer<typeof PriorityUpdateSchema>;
