# AI 项目协作说明

本仓库是 **Jasper Wu** 的个人网站和博客项目。项目基于 AstroWind 模板初始化，但当前方向是个人站：用于分享学习笔记、记录生活。修改时请保持这个个人站定位，除非用户明确要求，否则不要重新引入通用的 AstroWind 营销文案。

## 项目概览

- 框架：Astro 4.x
- 样式：Tailwind CSS
- 内容：Astro Content Collections，文章使用 Markdown/MDX
- 输出：静态站点，见 `astro.config.mjs` 中的 `output: 'static'`
- 包管理器：优先使用 pnpm，因为仓库中存在 `pnpm-lock.yaml`
- Node 版本要求：`>=18.14.1`

## 常用命令

- 安装依赖：`pnpm install`
- 启动开发服务器：`pnpm dev`
- 构建静态站点：`pnpm build`
- 预览生产构建：`pnpm preview`
- 格式化：`pnpm format`
- ESLint 检查：`pnpm lint:eslint`

如果本地没有 pnpm，可以使用 `package.json` 中等价的 npm scripts；但除非用户明确要求，不要改用其他包管理器，也不要随意新增或替换锁文件。

## 重要文件和目录

- `src/config.yaml`：站点核心配置，包括站点名称、正式域名、SEO 默认值、博客路径、分析工具、主题和 UI token。
- `src/navigation.js`：页头、页脚导航和社交链接。
- `src/pages/`：路由页面。博客动态路由位于 `src/pages/[...blog]/`。
- `src/pages/index.astro`：当前根首页，仍保留较多 AstroWind 模板内容。
- `src/pages/homes/`：AstroWind 保留下来的备用首页示例，包括 `personal.astro`。
- `src/content/post/`：博客文章目录，支持 Markdown/MDX。
- `src/content/config.ts`：文章内容集合的 frontmatter schema。
- `src/components/`：可复用 Astro 组件，按 `widgets`、`blog`、`common`、`ui` 分组。
- `src/layouts/`：基础布局、页面布局、Markdown 布局和落地页布局。
- `src/utils/`：配置加载、博客处理、永久链接、图片处理和构建任务等工具。
- `public/decapcms/config.yml`：Decap CMS 的文章编辑配置。
- `astro.config.mjs`：Astro 集成和构建配置。

## 内容规则

博客文章放在 `src/content/post/`。

推荐 frontmatter 示例：

```yaml
title: "文章标题"
excerpt: "文章摘要"
publishDate: 2025-05-24
updateDate: 2025-05-25
draft: false
image: "~/assets/images/example.jpg"
category: "分类名称"
tags:
  - astro
  - blog
author: "Jasper Wu"
```

schema 必需字段：

- `title`

常用可选字段：

- `excerpt`
- `publishDate`
- `updateDate`
- `draft`
- `image`
- `category`
- `tags`
- `author`
- `metadata`

根据现有文件风格选择 Markdown 或 MDX。图片路径尽量保持项目现有约定，源码图片通常使用 `~/assets/images/...`。

## 路由和永久链接

博客路由在 `src/config.yaml` 的 `apps.blog` 下配置。

当前关键配置：

- 博客列表路径：`/blog`
- 分类路径：`/category/[category]`
- 标签路径：`/tag/[tag]`
- 文章永久链接模式：`/%slug%`

在组件中生成链接时，优先使用 `src/utils/permalinks.ts` 中的工具函数，避免手写最终 URL。

## 样式和组件约定

- 遵循现有 Astro 组件风格：文件顶部是 frontmatter 脚本块，之后是模板 markup。
- 从 `src` 导入模块时使用 `~` alias。
- 新增 UI 前，优先复用 `src/components/widgets`、`src/components/ui`、`src/components/common` 中已有组件。
- Tailwind class 写法尽量和周围文件保持一致。
- 项目使用 `astro-icon`，包含 Tabler 图标和部分 Flat Color Icons。新增图标时优先使用现有的 `tabler:*` 图标名。
- 除非用户要求，不要做大范围视觉重构。项目正处于从 AstroWind 模板向个人站改造的过程中，局部、明确的修改更合适。

## 个人站方向

README 中描述该站点为：

- Jasper Wu
- 分享学习
- 记录生活
- 基于 Astro 4.x 构建
- 使用 AstroWind 初始化

替换模板内容时，优先使用适合个人博客的中文或中英双语文案。特别留意以下位置仍可能有 AstroWind 默认内容：

- `src/pages/index.astro`
- `src/pages/homes/*.astro`
- `src/navigation.js`
- `src/config.yaml`
- 页脚文案和社交链接
- SEO 标题、描述和 Open Graph 元数据

不要默认认为所有 demo 页面都应该出现在生产导航中。`homes` 和 `landing` 下的一些页面可能只是保留作参考。

## 验证方式

根据改动范围运行最小但有效的验证：

- 内容或 frontmatter 改动：`pnpm build`
- 组件或布局改动：`pnpm build`
- 仅格式化相关改动：必要时运行 `pnpm format`
- JavaScript、TypeScript 或 Astro 逻辑改动：`pnpm lint:eslint` 和 `pnpm build`

如果因为本地环境限制导致命令无法运行，需要在最终回复中明确说明。

## AI 修改守则

- 修改范围保持在用户请求之内。
- 除非用户要求清理模板，否则不要删除 demo 或模板页面。
- 做窄范围功能修改时，不要顺手重写无关的导航、SEO 或配置。
- 除非任务和部署有关，不要修改 `vercel.json`、`netlify.toml`、`public/_headers`。
- 不要随意更换包管理器，也不要随意重新生成锁文件。
- 保留用户已有改动，即使周围模板内容看起来还没整理完。
- 优先选择清晰、直接的内容和实现，避免不必要的抽象。
