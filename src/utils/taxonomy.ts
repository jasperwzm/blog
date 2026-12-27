// 分类体系：两类（学习笔记 / 生活随笔）。
// frontmatter 里直接写中文分类名，URL 用 ASCII slug 保持链接干净。

import { href } from '~/utils/links';

export interface Category {
  name: string;
  slug: string;
  stamp: string;
  description: string;
}

export const CATEGORIES: Category[] = [
  {
    name: '学习笔记',
    slug: 'study',
    stamp: '学',
    description: '把弄懂的事讲清楚，也把没弄懂的记下来。',
  },
  {
    name: '生活随笔',
    slug: 'life',
    stamp: '记',
    description: '记下普通的一天，和它小小的闪光。',
  },
];

export const categoryByName = (name: string): Category | undefined => CATEGORIES.find(c => c.name === name);

export const categoryBySlug = (slug: string): Category | undefined => CATEGORIES.find(c => c.slug === slug);

/** 分类页链接；未知分类回退到 encodeURIComponent。 */
export const categoryHref = (name: string): string =>
  href(`/category/${categoryByName(name)?.slug ?? encodeURIComponent(name)}`);

/** 标签页链接；中文标签由浏览器自动编码。 */
export const tagHref = (tag: string): string => href(`/tag/${encodeURIComponent(tag)}`);

export const formatDate = (date: Date): string =>
  `${date.getFullYear()} 年 ${date.getMonth() + 1} 月 ${date.getDate()} 日`;
