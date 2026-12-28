import { SITE } from '~/utils/config';
import { href } from '~/utils/links';
import { getCanonical } from '~/utils/permalinks';

export type JsonLd = Record<string, unknown>;

export interface BreadcrumbItem {
  name: string;
  /** 站内路径（不带 base，例如 /post、/category/study）。 */
  path: string;
}

export interface BlogPostingInput {
  title: string;
  description: string;
  /** 站内路径（不带 base，例如 /post/hello）。 */
  path: string;
  datePublished: Date;
  dateModified?: Date;
  author: string;
  /** 已解析的绝对图片地址。 */
  image?: string;
  section?: string;
  keywords?: string[];
}

export interface WebSiteInput {
  name: string;
  description: string;
  /** 站内路径（不带 base）。 */
  path?: string;
  language?: string;
}

export interface PersonInput {
  name: string;
  jobTitle?: string;
  /** 站内路径（不带 base）。 */
  path?: string;
  sameAs?: string[];
  description?: string;
}

/** 把站内路径转换为与页面 canonical 一致的绝对地址（自动补 base）。 */
export const absoluteUrl = (path: string): string => {
  if (/^https?:\/\//i.test(path)) return path;
  return String(getCanonical(href(path)));
};

/** 把当前页面 pathname（已包含 base）转换为 canonical 绝对地址。 */
export const canonicalUrl = (pathname: string): string => String(getCanonical(pathname));

const SITE_ORIGIN = (SITE.site ?? '').replace(/\/+$/, '');

/** 默认分享图的绝对地址；传入构建期生成的图片路径（如 /_astro/default.xxx.webp）。 */
export const absoluteAssetUrl = (assetPath: string): string => {
  if (/^https?:\/\//i.test(assetPath)) return assetPath;
  const normalized = assetPath.startsWith('/') ? assetPath : `/${assetPath}`;
  const base = href('/').replace(/\/+$/, '');
  if (base && (normalized === base || normalized.startsWith(`${base}/`))) {
    return `${SITE_ORIGIN}${normalized}`;
  }
  return `${SITE_ORIGIN}${base}${normalized}`;
};

export const buildBlogPosting = ({
  title,
  description,
  path,
  datePublished,
  dateModified,
  author,
  image,
  section,
  keywords,
}: BlogPostingInput): JsonLd => {
  const url = absoluteUrl(path);
  const data: JsonLd = {
    '@type': 'BlogPosting',
    headline: title,
    description,
    url,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
    datePublished: datePublished.toISOString(),
    dateModified: (dateModified ?? datePublished).toISOString(),
    author: {
      '@type': 'Person',
      name: author,
      url: absoluteUrl('/about'),
    },
    publisher: {
      '@type': 'Person',
      name: SITE.name,
      url: absoluteUrl('/'),
    },
    inLanguage: 'zh-CN',
  };

  if (image) data.image = image;
  if (section) data.articleSection = section;
  if (keywords && keywords.length > 0) data.keywords = keywords.join(', ');

  return data;
};

export const buildBreadcrumbList = (items: BreadcrumbItem[]): JsonLd => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: item.name,
    item: absoluteUrl(item.path),
  })),
});

export const buildWebSite = ({ name, description, path = '/', language = 'zh-CN' }: WebSiteInput): JsonLd => ({
  '@type': 'WebSite',
  name,
  description,
  url: absoluteUrl(path),
  inLanguage: language,
});

export const buildPerson = ({ name, jobTitle, path = '/about', sameAs = [], description }: PersonInput): JsonLd => {
  const data: JsonLd = {
    '@type': 'Person',
    name,
    url: absoluteUrl(path),
  };

  if (jobTitle) data.jobTitle = jobTitle;
  if (description) data.description = description;
  if (sameAs.length > 0) data.sameAs = sameAs;

  return data;
};

/** 把多个节点合并成一个 @graph，统一 @context。 */
export const buildJsonLdGraph = (nodes: JsonLd[]): JsonLd => ({
  '@context': 'https://schema.org',
  '@graph': nodes,
});

/** 安全序列化 JSON-LD，避免内容里的 </script> 或 HTML 注释破坏脚本标签。 */
export const serializeJsonLd = (data: unknown): string =>
  JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
