// 站内链接前缀：GitHub Pages 项目站部署在 /blog 子路径下。
// 来源：src/config.yaml 的 site.base（CI 构建时可被 DEPLOY_BASE_PATH 覆盖），见 astro.config.mjs。
export const BASE = import.meta.env.BASE_URL.replace(/\/+$/, '');

/**
 * 给站内绝对路径补上 base 前缀。
 * href('/post') → '/blog/post'
 * href('/')     → '/blog'（无 base 时为 '/'）
 */
export const href = (path: string): string => {
  const p = path.startsWith('/') ? path : `/${path}`;
  if (p === '/') return BASE || '/';
  return `${BASE}${p}`;
};
