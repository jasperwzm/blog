# AI 项目协作说明

本仓库是 **Jasper Wu** 的个人网站和博客项目（站名「Jasper 的秘密小屋」）。它从 AstroWind 模板起步，但已改造成个人站：方框式布局的多页面静态博客。修改时请保持这个个人站定位和现有设计语言，除非用户明确要求，否则不要重新引入 AstroWind 的营销文案、组件或页面。

## 项目概览

- 框架：Astro 7（`output: 'static'`）
- 样式：Tailwind CSS 4（`@tailwindcss/vite` 插件按需生成，**没有** tailwind.config 文件）+ 手写全局样式 `src/assets/styles/frame.css`
- 内容：Astro Content Collections（`src/content.config.ts`，glob loader），文章在 `src/content/post/*.md`
- 质量工具：ESLint 10（flat config：`eslint.config.mjs`）+ Prettier 3（`prettier.config.mjs`）
- 包管理器：pnpm（有 `pnpm-lock.yaml`，不要换管理器或删锁文件）
- Node：`>=22.23.4`（见 `package.json` engines，Astro 7 的要求）
- 部署：GitHub Pages（`.github/workflows/deploy.yml`），站点子路径 `base: '/blog'`

## 常用命令

- 安装依赖：`pnpm install`
- 开发：`pnpm dev`
- 构建：`pnpm build`
- 本地预览：`pnpm preview` —— 地址**带 `/blog` 前缀**，以 astro 输出的 `http://localhost:PORT/blog` 为准。注意：本机 4321/4322 端口可能被其他进程占用，`127.0.0.1` 与 `localhost` 可能解析到不同进程，优先用输出里的 localhost 地址。
- 格式化：`pnpm format`（或对单个文件 `npx prettier --write <file>`）
- Lint：`pnpm lint:eslint`

## 提交规范（Conventional Commits）

提交信息由 husky 钩子（`.husky/commit-msg`）+ commitlint 强制校验，不合规的提交会被直接拒绝；规则定义在 `commitlint.config.mjs`。

格式：`type(scope): subject`（scope 可选，如 `frame`、`post`、`deps`）

| type       | 用法                                                                   |
| ---------- | ---------------------------------------------------------------------- |
| `feat`     | 新功能、新页面、新内容                                                 |
| `fix`      | 修复 bug                                                               |
| `perf`     | 性能优化                                                               |
| `refactor` | 重构（不改行为、不修 bug）                                             |
| `docs`     | 文档（AGENTS.md、说明文字）                                            |
| `style`    | 代码格式（prettier/eslint，不改逻辑；**页面样式改动用 `feat`/`fix`**） |
| `chore`    | 杂务：依赖、配置、日常维护                                             |
| `build`    | 构建系统变更                                                           |
| `ci`       | CI/CD（如 `deploy.yml`）                                               |
| `test`     | 测试                                                                   |
| `revert`   | 回滚提交                                                               |

约束：

- header（首行）不超过 100 字符；subject 结尾不加句号
- subject 用中文完全可以
- 合并提交（`Merge ...`）自动放行

示例：

- `feat: 新增关于页`
- `fix(frame): 修复开灯状态换页后失效`
- `perf: 预加载标题字体`
- `chore(deps): 升级 astro 到 7.5.3`

新克隆的仓库执行一次 `pnpm install`（`prepare` 脚本运行 husky）后钩子即生效。

## 设计约定（改布局/脚本前必读）

1. **方框外壳**：所有页面共享 `src/layouts/FrameLayout.astro`（页头导航、开关灯、页脚）与外层方框。内容在方框内部滚动：`.home-main` 是唯一滚动容器（`overflow-x: clip; overflow-y: auto`），方框永远完整保留在视口内。
2. **顶部区域一致性**：页头位置和内容起始偏移必须在所有页面一致。`.home-frame` / `.main-inner` 的内边距与媒体查询**只允许写在 `frame.css`**，不要写进单页样式；页面内容一律顶部对齐（`justify-content: flex-start`）。
3. **站内链接**：一律用 `href()`（`src/utils/links.ts`）补 `/blog` 前缀——`href('/post')` → `/blog/post`，不要手写绝对路径。分类/标签链接用 `src/utils/taxonomy.ts` 的 `categoryHref` / `tagHref` / `formatDate`。
4. **页面脚本与 ClientRouter**：`Layout.astro` 启用了 `<ClientRouter />`（多页瞬时切换，整页无刷新）。模块 `<script>` 只在首次加载执行一次：绑定**换页后新节点**的事件必须包在 `document.addEventListener('astro:page-load', ...)` 里（FrameLayout 的开关灯/回顶、文章页 TOC 滚动监听都是这个模式）；换页后恢复 `localStorage` 主题用 `astro:after-swap`。新写脚本请沿用这两个事件，否则换页后会失效。
5. **样式分层**：全站共享样式与设计 token（`--wall/--paper/--ink/--accent` 等，`.dark` 下整体切换）在 `src/assets/styles/frame.css`；首页专属样式写在 `src/pages/index.astro` 的 `<style is:global>`；Tailwind 工具类可用但保持克制。
6. **代码高亮**：Markdown 代码块用 Astro 内置 Shiki，无需配置。
7. **字体**：正文使用系统无衬线字体栈（不引入 Inter）；自托管子集在 `src/assets/fonts/`（共约 35KB），用 `@font-face` 声明。不要给字体加 `<link rel="preload">`，避免抢占首屏 CSS 带宽；如确需 preload，先做慢网对比测试。

## 重要文件和目录

- `src/config.yaml`：站点名、`site.site`（正式域名，本地是占位符；CI 构建时由 `DEPLOY_SITE_URL` 覆盖）、`site.base`（`/blog`，CI 由 `DEPLOY_BASE_PATH` 覆盖）、SEO 默认值、i18n（zh-CN）
- `src/content.config.ts`：文章集合 schema（`category` 枚举：`学习笔记` / `生活随笔`）
- `src/content/post/`：Markdown 文章（文件名即 URL slug，小写连字符）
- `src/layouts/FrameLayout.astro`：方框外壳、导航当前页高亮、开关灯与回顶脚本
- `src/layouts/Layout.astro`：`<head>`（ClientRouter、主题初始化、SEO 组件）
- `src/assets/styles/frame.css`：全站共享样式（方框、框内滚动、列表、正文排版、文章 TOC、关于页）
- `src/utils/links.ts`：`BASE` 与 `href()` 链接前缀
- `src/utils/taxonomy.ts`：分类体系（学习笔记/study、生活随笔/life）与归档链接
- `src/components/home/CabinScene.astro`：首页小屋 SVG 插画（固定配色，深浅色通用）
- `src/components/home/PostList.astro`：手记列表组件
- `src/pages/`：`/`（首页）、`/post`（手记列表）、`/post/[slug]`（文章详情，右侧「本篇导航」TOC）、`/category/[category]`、`/tag/[tag]`、`/about`、`/rss.xml`
- `public/`：robots.txt 等静态资源；`dist/` 为构建产物（git 忽略）

## 内容规则

frontmatter 必需 `title`；常用可选 `excerpt`、`publishDate`、`updateDate`、`draft`、`category`、`tags`、`author`。`category` 只能是 `学习笔记` 或 `生活随笔`（schema 枚举，写错构建直接失败）。

```yaml
title: '文章标题'
excerpt: '文章摘要'
publishDate: 2026-12-28
category: '学习笔记'
tags:
  - astro
author: 'Jasper'
```

新文章：在 `src/content/post/` 直接新建 `.md` 即可，无需注册路由。

## 验证方式

- 内容或样式改动：`pnpm build`
- JS/TS/Astro 逻辑改动：`pnpm lint:eslint` + `pnpm build`
- 涉及布局、导航、页面脚本的改动：构建后 `pnpm preview` 目检——方框完整、框内滚动、导航高亮、页面切换无顶部抖动、无横向滚动条、开灯状态跨页保持
- 提交前对改过的文件跑 `npx prettier --write <files>`（`pnpm-lock.yaml`、`.pnpm-store` 已在 `.prettierignore` 中保护）
- 因环境限制无法运行的命令，需要在最终回复中明确说明

## AI 修改守则

- 修改范围保持在用户请求之内；**用户会直接编辑文件，务必保留其已有改动**（改前重读文件，注意并行编辑）
- 不要删除 demo/模板残留除非用户要求；发现死代码先报告再动手
- 除非任务与部署有关，不要修改 `.github/workflows/deploy.yml`、`vercel.json`、`netlify.toml`、`public/_headers`
- 包管理器固定 pnpm；升级依赖时用 `pnpm install` 更新锁文件，不要换管理器或删锁文件
- 不要创建 git commit / push，除非用户明确要求
- 优先选择清晰、直接的实现，避免不必要的抽象
