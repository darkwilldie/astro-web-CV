# My Resume Astro

基于 Astro 的三语个人简历网站，包含项目经历、技能与奖项、深色模式和邮箱联系页。

| 语言 | 简历 | 联系 |
| --- | --- | --- |
| English | `/` | `/contact` |
| 简体中文 | `/zh` | `/zh/contact` |
| 日本語 | `/ja` | `/ja/contact` |

翻译在 `src/data/translations.json` 中维护。Astro 在构建时生成六个 HTML 页面，并将图片转换为 WebP。Bootstrap、字体和页面脚本随站点构建。

## 本地运行

使用 Node.js 24 和 `package.json` 指定的 pnpm 版本。

```bash
pnpm install --frozen-lockfile
pnpm run dev
```

- `pnpm run check` 检查 Astro 和 TypeScript 类型。
- `pnpm run build` 将静态站点构建到 `dist/`。
- `pnpm run preview` 预览构建产物。

## 部署

在 Vercel 导入仓库并选择 Astro 框架。项目使用 `pnpm run build` 生成 `dist/`，由 `vercel.json` 设置 HTTP 安全响应头。

`astro.config.mjs` 中的 `site` 应指向当前可访问的正式域名，供 canonical 和多语言链接使用。
