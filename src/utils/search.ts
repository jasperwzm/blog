export interface SearchIndexItem {
  title: string;
  excerpt: string;
  category: string;
  tags: string[];
  /** 已格式化的发布日期，用于结果展示。 */
  date: string;
  /** 站内文章地址（已带 base）。 */
  url: string;
  /** Markdown 去掉标记与代码块后的纯文本。 */
  body: string;
}

export interface SearchResult {
  item: SearchIndexItem;
  score: number;
  order: number;
}

/** 统一大小写与全角/半角，便于中英文子串匹配。 */
export const normalizeSearchText = (value: string): string => value.normalize('NFKC').toLowerCase();

/** 按空白拆分搜索词并去重；多个词之间是 AND 关系。 */
export const splitSearchTerms = (query: string): string[] =>
  Array.from(new Set(normalizeSearchText(query).split(/\s+/).filter(Boolean)));

const FIELD_WEIGHTS = {
  title: 100,
  tags: 60,
  excerpt: 40,
  category: 30,
  body: 10,
} as const;

/** 每个词都必须命中至少一个字段，得分按命中字段累加。 */
export const scoreSearchItem = (item: SearchIndexItem, terms: string[]): number => {
  if (terms.length === 0) return 0;

  const fields = {
    title: normalizeSearchText(item.title),
    tags: normalizeSearchText(item.tags.join(' ')),
    excerpt: normalizeSearchText(item.excerpt),
    category: normalizeSearchText(item.category),
    body: normalizeSearchText(item.body),
  };

  let score = 0;
  for (const term of terms) {
    let termScore = 0;
    if (fields.title.includes(term)) termScore += FIELD_WEIGHTS.title;
    if (fields.tags.includes(term)) termScore += FIELD_WEIGHTS.tags;
    if (fields.excerpt.includes(term)) termScore += FIELD_WEIGHTS.excerpt;
    if (fields.category.includes(term)) termScore += FIELD_WEIGHTS.category;
    if (fields.body.includes(term)) termScore += FIELD_WEIGHTS.body;
    if (termScore === 0) return 0;
    score += termScore;
  }

  return score;
};

/** 搜索并按得分、原文顺序（索引已按日期倒序）排序，最多返回 limit 条。 */
export const searchPosts = (items: SearchIndexItem[], query: string, limit = 20): SearchResult[] => {
  const terms = splitSearchTerms(query);
  if (terms.length === 0) return [];

  return items
    .map((item, order) => ({ item, score: scoreSearchItem(item, terms), order }))
    .filter(result => result.score > 0)
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, limit);
};

const firstMatchIndex = (text: string, terms: string[]): number => {
  const normalized = normalizeSearchText(text);
  let best = -1;
  for (const term of terms) {
    const index = normalized.indexOf(term);
    if (index !== -1 && (best === -1 || index < best)) best = index;
  }
  return best;
};

const pickSnippetSource = (item: SearchIndexItem, terms: string[]): string => {
  const excerpt = item.excerpt.replace(/\s+/g, ' ').trim();
  if (excerpt && terms.some(term => normalizeSearchText(excerpt).includes(term))) return excerpt;
  return (item.body || item.excerpt).replace(/\s+/g, ' ').trim();
};

/** 生成命中片段：优先摘要，其次围绕正文首个命中词截取。 */
export const buildSearchSnippet = (item: SearchIndexItem, terms: string[], maxLength = 96): string => {
  const source = pickSnippetSource(item, terms);
  if (!source) return '';
  if (source.length <= maxLength) return source;

  const matchIndex = firstMatchIndex(source, terms);
  const anchor = matchIndex === -1 ? 0 : matchIndex;
  const start = Math.max(0, Math.min(anchor - Math.floor(maxLength / 3), source.length - maxLength));
  const end = Math.min(source.length, start + maxLength);
  const prefix = start > 0 ? '…' : '';
  const suffix = end < source.length ? '…' : '';

  return `${prefix}${source.slice(start, end).trim()}${suffix}`;
};
