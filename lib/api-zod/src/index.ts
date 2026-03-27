import { z } from "zod";

export const PovSchema = z.enum(["第一人称", "第三人称"]);

export const MoodQuadrantSchema = z.object({
  quadrant: z.enum([
    "warm-calm",
    "cold-calm",
    "warm-tense",
    "cold-tense",
  ]),
  temperature: z.enum(["warm", "cold"]),
  tension: z.enum(["calm", "tense"]),
});

export const FocusTypeSchema = z.enum([
  "relationship",
  "scene",
  "emotion",
]);

export const KeywordNodeSchema = z.object({
  label: z.string().min(1).max(50),
  order: z.number().int().min(0),
  weight: z.number().min(0).max(1),
});

export const GenerateNovelOpeningBody = z.object({
  moodQuadrant: MoodQuadrantSchema,
  focusType: FocusTypeSchema,
  keywordNodes: z.array(KeywordNodeSchema).min(1).max(5),
  pov: PovSchema,
  revisionInstruction: z.string().max(200).optional(),
});

export const GenerateNovelOpeningResponse = z.object({
  text: z.string(),
});

export const HealthCheckResponse = z.object({
  status: z.string(),
});

export type GenerateNovelOpeningBodyType = z.infer<
  typeof GenerateNovelOpeningBody
>;
export type GenerateNovelOpeningResponseType = z.infer<
  typeof GenerateNovelOpeningResponse
>;
