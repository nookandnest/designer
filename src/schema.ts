import { z } from 'zod';

export const Vec3 = z.tuple([z.number(), z.number(), z.number()]);

export const Material = z.object({
  color: z.string().default('#888888'),
  roughness: z.number().min(0).max(1).default(0.7),
});

export const Part = z.object({
  id: z.string(),
  type: z.enum(['box', 'sqTube', 'roundTube', 'panel']),
  profile: z.string(),
  mat: z.string(),
  len: z.number().positive(),
  pos: Vec3,
  rot: Vec3.default([0, 0, 0]),
});

export const Joint = z.object({
  id: z.string(),
  a: z.string(),               // "partId:start" | "partId:end"
  b: z.string(),
  type: z.enum(['fixed', 'hinge', 'slide']),
  axis: Vec3.optional(),
  min: z.number().optional(),
  max: z.number().optional(),
});

export const Scene = z.object({
  version: z.literal(1),
  unit: z.enum(['mm', 'cm', 'm', 'in']).default('mm'),
  materials: z.record(z.string(), Material),
  parts: z.array(Part),
  joints: z.array(Joint).default([]),
});

export type Scene = z.infer<typeof Scene>;
export type Part = z.infer<typeof Part>;
export type Joint = z.infer<typeof Joint>;
