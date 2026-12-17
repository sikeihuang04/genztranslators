# GenZ Translator 维护指南

给任何接手维护这个网站的 AI 或开发者。读完这份文件即可上手。

## 项目是什么

中英网络俚语词典网站，**先审后放**模式（无账号体系）：

- 访客在「共创」页提交词条 → 进入**待审队列**，公开词库不可见
- 站长打开 `/review` 输入审核密钥 → 「通过」则公开、「拒绝」则删除
- 数据库永久保存（Neon 托管 PostgreSQL）

## 线上环境

| 项目 | 值 |
|---|---|
| 生产域名 | https://genztranslators.site 和 https://www.genztranslators.site |
| 兜底域名 | https://genztranslators.vercel.app |
| 代码仓库 | https://github.com/sikeihuang04/genztranslators（公开） |
| Vercel | 账号 sikeihuang04，团队/项目名均为 genztranslators |
| 数据库 | Neon（PostgreSQL），项目 proud-night-59526353 |
| 环境变量 | Vercel 已配置 DATABASE_URL 与 REVIEW_KEY（Production/Preview 双环境 Secret） |

## 技术栈

TanStack Start + React 19 + TypeScript + Vite + Tailwind CSS 4 + Neon Postgres（pg 驱动）+ TanStack Query + Zod + Playwright（E2E）

## 目录速览

```
src/routes/        index.tsx（首页）、review.tsx（审核台）、__root.tsx
src/components/    twin-app.tsx（首页三标签：翻译/词库/共创）
                   contribute.tsx（提交表单）、deck.tsx（词库卡片）
src/lib/           contributions.ts（核心 server functions：提交/列表/审核）
                   db.ts（DATABASE_URL→Neon，无则内存 PGLite）
                   copy.ts（中/英/繁/粤四语文案）、moderation.ts、translate.ts
migrations/        0001_contributions.sql（数据库结构）
scripts/           migrate.mjs（幂等迁移执行器）
neon.ts            Neon 部署配置（分支策略）
vercel.json        Vercel 构建配置（installCommand）
```

## 怎么跑起来

要求 **Node.js ≥ 22**（推荐 24，npm scripts 用了 `--env-file-if-exists`）。

```bash
npm install
npm run dev        # → http://localhost:8080
```

- 没有 `.env.local` 时自动用**内存数据库**（PGLite）：功能齐全、数据重启即失 —— 开发 UI、改文案完全够用
- 有 `.env.local`（含 DATABASE_URL）时连真实 Neon
- 质量检查：`npm run typecheck`、`npm test`（约 197 项）、`npm run build`

## 怎么发布更新

**方式 A（推荐，GitHub 自动部署）**：改完代码 → `git add . && git commit -m "..." && git push` → Vercel 自动重新部署，约 2-3 分钟生效。

**方式 B（Vercel CLI 手动部署）**：`vercel login`（用站长 GitHub 账号登录，会弹浏览器）→ `vercel deploy --prod`。

新机器 push 前需先登录 GitHub（`gh auth login` 或 git credential）。

## 审核与日常运营

- 审核台：`genztranslators.site/review`，密钥见压缩包内SECRETS.md文件（站长自己保管）
- 审核密钥验证失败时审核接口 **fail-closed**（生产环境未配置 REVIEW_KEY 时任何审核操作都被拒绝，不会敞开）
- 看数据：Neon 控制台 https://console.neon.tech

## 数据库

- 表 `contributions(id, entry jsonb, normalized_forms text[], status, created_at)`
- `status`：`pending`（待审）→ `approved`（公开）；拒绝即**删行**
- 迁移：`npm run build` 会自动执行 `db:migrate`（幂等，可重复跑）；新增结构写 `migrations/000N_*.sql`
- 查重：提交时按 `normalized_forms` 与 pending/approved 对比

## 安全红线

- **REVIEW_KEY（审核密钥）绝不能提交到 git / 公开仓库** —— 仓库是公开的
- `.env.local` 含数据库密码，已被 .gitignore 排除，勿提交
- 词条先审后放是核心产品逻辑，不要改成"提交即公开"

## 常见维护任务速查

| 任务 | 改哪里 |
|---|---|
| 改界面文案 | `src/lib/copy.ts`（zh / en / hant / yue 四套） |
| 改提交/审核逻辑 | `src/lib/contributions.ts`（server functions） |
| 改样式 | 组件里的 Tailwind 类名 |
| 加数据库字段 | `migrations/000N_*.sql` + `src/lib/types.ts` |
| 排查线上问题 | Vercel 控制台看构建日志；本地 `npm run dev` 复现 |

## 原开发机特殊环境（如在站长那台 Mac 上工作）

- 直连外网不稳，联网命令必须带代理：`HTTPS_PROXY=http://127.0.0.1:7897 HTTP_PROXY=http://127.0.0.1:7897`（node 程序再加 `NODE_OPTIONS=--use-env-proxy`；git 加小写 http_proxy/https_proxy）
- 代理软件没开时所有联网命令会失败
- 全局 npm 装 /usr/local 无权限 → 用 `npm i -g --prefix ~/.local xxx`；vercel CLI 在 `~/.local/bin/vercel`
- Playwright 用系统 Chrome（`chromium.launch({ channel: "chrome" })`）

## 测试

- `npm test`：单元/集成测试
- E2E 用 Playwright：提交词条 → 审核前不可见 → /review 用密钥通过 → 公开可见；拒绝 → 不可见
