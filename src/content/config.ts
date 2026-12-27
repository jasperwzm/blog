import { defineCollection, z } from 'astro:content';

const post = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    excerpt: z.string().optional(),
    publishDate: z.coerce.date(),
    updateDate: z.coerce.date().optional(),
    draft: z.boolean().default(false),
    category: z.enum(['学习笔记', '生活随笔']),
    tags: z.array(z.string()).default([]),
    author: z.string().default('Jasper'),
  }),
});

export const collections = { post };
