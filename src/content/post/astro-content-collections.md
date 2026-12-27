---
title: '用 Astro Content Collections 管理博客内容'
excerpt: '把文章从组件里搬进 Markdown，并用 schema 给 frontmatter 上一道保险的完整过程。'
publishDate: 2026-12-20
category: '学习笔记'
tags:
  - astro
  - 前端
---

最近把小屋的博客系统从「写死在页面里」改成了 Astro 的 Content Collections。记录一下过程里弄懂的几件事。

## 为什么不用 glob 直接读文件

一开始我用 `import.meta.glob('../content/post/*.md')` 自己解析 frontmatter，很快遇到两个问题：字段写错了不会报错，日期解析各处不一致。Content Collections 把这两件事收走了——用 `defineCollection` 声明集合，再用 zod 描述 frontmatter 的形状：

```ts
import { defineCollection, z } from 'astro:content';

const post = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    excerpt: z.string().optional(),
    publishDate: z.coerce.date(),
    category: z.enum(['学习笔记', '生活随笔']),
    tags: z.array(z.string()).default([]),
  }),
});

export const collections = { post };
```

从这以后，`category` 拼错字、`publishDate` 写成非法日期，构建阶段就会直接失败，而不是线上出现一个空白卡片。

## 查询与渲染

有了 schema，查询和渲染变得很短：

```ts
import { getCollection } from 'astro:content';

const posts = (await getCollection('post', ({ data }) => !data.draft)).sort(
  (a, b) => b.data.publishDate.getTime() - a.data.publishDate.getTime()
);
```

详情页里用 `render(entry)` 拿渲染好的 `Content` 组件，Markdown 的样式化只需要给正文容器套一层排版样式。

## 一个容易踩的坑

`z.coerce.date()` 接受字符串再转 Date，但如果 frontmatter 里写 `publishDate: 2026-12-20`（不加引号），YAML 会先把它解析成 Date 对象，行为依赖 YAML 版本。我的习惯是统一写成带引号的字符串，让 zod 做唯一的转换入口。

搬家之后，写新文章只需要在 `src/content/post/` 里新建一个 Markdown 文件。小屋终于有了「放进去就好」的感觉。
