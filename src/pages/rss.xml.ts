import { getCollection } from 'astro:content';

import { SITE } from '~/utils/config';
import { BASE } from '~/utils/links';

const escapeXml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

export async function GET() {
  const posts = (await getCollection('post', ({ data }) => !data.draft)).sort(
    (a, b) => b.data.publishDate.getTime() - a.data.publishDate.getTime()
  );

  const origin = (SITE.site ?? '').replace(/\/+$/, '');
  const siteUrl = (path: string) => `${origin}${BASE}${path}`;

  const items = posts
    .map(post => {
      const url = siteUrl(`/post/${post.id}`);
      return `    <item>
      <title>${escapeXml(post.data.title)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <pubDate>${post.data.publishDate.toUTCString()}</pubDate>
      ${post.data.excerpt ? `<description>${escapeXml(post.data.excerpt)}</description>` : ''}
      ${post.data.category ? `<category>${escapeXml(post.data.category)}</category>` : ''}
    </item>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(`${SITE.name} · 手记`)}</title>
    <link>${escapeXml(siteUrl('/post'))}</link>
    <description>${escapeXml('分享学习，记录生活。')}</description>
    <language>zh-CN</language>
    <atom:link href="${escapeXml(siteUrl('/rss.xml'))}" rel="self" type="application/rss+xml"/>
${items}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
}
