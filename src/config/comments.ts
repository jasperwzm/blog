export type GiscusMapping = 'pathname' | 'url' | 'title' | 'og:title' | 'specific' | 'number';

export interface GiscusConfig {
  /** 公开的 GitHub 仓库，格式为 owner/repo，并已启用 Discussions。 */
  repo: string;
  /** GitHub 仓库 ID，可在 giscus.app 配置页面获取。 */
  repoId: string;
  /** GitHub Discussions 分类名称。 */
  category: string;
  /** Discussions 分类 ID，可在 giscus.app 配置页面获取。 */
  categoryId: string;
  /** 讨论映射方式；默认 specific，由组件传入去掉尾斜杠的当前路径。 */
  mapping: GiscusMapping;
  strict: boolean;
  reactionsEnabled: boolean;
  inputPosition: 'top' | 'bottom';
  lang: string;
}

/**
 * 全局 Giscus 配置。
 * 在 https://giscus.app 填入公开仓库并启用 Discussions 后，把生成的
 * repo / repoId / category / categoryId 填到下面即可开启评论与留言板。
 * 任一必填项为空时，全站不渲染评论区，也不加载 giscus.app 脚本。
 */
export const GISCUS_CONFIG: GiscusConfig = {
  repo: 'jasperwzm/blog',
  repoId: 'R_kgDOLEn4zQ',
  category: 'Announcements',
  categoryId: 'DIC_kwDOLEn4zc4DOmFG',
  mapping: 'specific',
  strict: false,
  reactionsEnabled: true,
  inputPosition: 'top',
  lang: 'zh-CN',
};

export const isGiscusConfigured = (config: GiscusConfig = GISCUS_CONFIG): boolean => {
  const repo = config.repo.trim();
  const hasValidRepo = /^[^/\s]+\/[^/\s]+$/.test(repo);
  return Boolean(hasValidRepo && config.repoId.trim() && config.category.trim() && config.categoryId.trim());
};
