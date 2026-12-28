import { getCollection } from 'astro:content';

import type { CollectionEntry } from 'astro:content';

export type PostEntry = CollectionEntry<'post'>;

/** 按发布时间倒序排列（最新在前）。 */
export const sortPostsByDateDesc = (posts: PostEntry[]): PostEntry[] =>
  [...posts].sort((a, b) => b.data.publishDate.getTime() - a.data.publishDate.getTime());

/** 获取全部已发布文章，按发布时间倒序。 */
export const getPublishedPosts = async (): Promise<PostEntry[]> =>
  sortPostsByDateDesc(await getCollection('post', ({ data }) => !data.draft));

export interface AdjacentPosts {
  /** 较早发布的一篇（上一篇）。 */
  older?: PostEntry;
  /** 较晚发布的一篇（下一篇）。 */
  newer?: PostEntry;
}

/**
 * 计算当前文章的上下篇。
 * 传入的文章列表需已按发布时间倒序排列。
 */
export const getAdjacentPosts = (posts: PostEntry[], currentId: string): AdjacentPosts => {
  const index = posts.findIndex(post => post.id === currentId);
  if (index === -1) return {};

  return {
    older: posts[index + 1],
    newer: posts[index - 1],
  };
};
