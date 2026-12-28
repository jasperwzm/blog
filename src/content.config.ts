import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const post = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/post' }),
  schema: z.object({
    title: z.string(),
    excerpt: z.string().optional(),
    publishDate: z.coerce.date(),
    updateDate: z.coerce.date().optional(),
    draft: z.boolean().default(false),
    category: z.enum(['学习笔记', '生活随笔']),
    tags: z.array(z.string()).default([]),
    author: z.string().default('Jasper'),
    comments: z.boolean().default(true),
  }),
});

export const collections = { post };
