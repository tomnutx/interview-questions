import { defineCollection, z } from 'astro:content'
import { glob } from 'astro/loaders'

const questions = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/questions' }),
  schema: z.object({
    title: z.string(),
    stack: z.enum(['react', 'typescript', 'nodejs', 'nestjs', 'mysql', 'postgresql', 'javascript', 'api', 'aws', 'devops', 'security']),
    created: z.coerce.date(),
    difficulty: z.enum(['easy', 'medium', 'hard']).default('medium'),
    tags: z.array(z.string()).default([]),
    order: z.number().default(0),
    summary: z.string().optional(),
  }),
})

const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    updated: z.coerce.date().optional(),
  }),
})

export const collections = { questions, pages }