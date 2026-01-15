import { z } from 'zod';

export const CategorySchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1, 'Category name is required'),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid color format'),
  order: z.number().int().min(0),
  enabledFields: z.array(z.string()).optional(),
  isDefault: z.boolean().optional(),
});

export const CategoryCreateSchema = CategorySchema.omit({ id: true, order: true });
export const CategoryUpdateSchema = CategorySchema.partial().required({ id: true });

export type CategorySchemaType = z.infer<typeof CategorySchema>;
export type CategoryCreateSchemaType = z.infer<typeof CategoryCreateSchema>;
export type CategoryUpdateSchemaType = z.infer<typeof CategoryUpdateSchema>;
