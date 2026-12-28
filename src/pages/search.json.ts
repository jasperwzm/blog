import type { APIRoute } from 'astro';

import { href } from '~/utils/links';
import { getPublishedPosts } from '~/utils/posts';
import { markdownToPlainText } from '~/utils/reading';
import type { SearchIndexItem } from '~/utils/search';
import { formatDate } from '~/utils/taxonomy';

export const GET: APIRoute = async () => {
  const posts = await getPublishedPosts();
  const items: SearchIndexItem[] = posts.map(post => ({
    title: post.data.title,
    excerpt: post.data.excerpt ?? '',
    category: post.data.category,
    tags: post.data.tags,
    date: formatDate(post.data.publishDate),
    url: href(`/post/${post.id}`),
    body: markdownToPlainText(post.body ?? ''),
  }));

  return new Response(JSON.stringify(items), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};
