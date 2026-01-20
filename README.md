# 小红书内容创作助手

为小红书自媒体创作者打造的一站式内容辅助平台。

## 快速开始

### 1. 创建 Supabase 项目

访问 [supabase.com](https://supabase.com) 并创建新项目。

### 2. 运行数据库迁移

在 Supabase Dashboard 的 SQL Editor 中运行 `supabase/migrations/001_initial_schema.sql`

### 3. 配置环境变量

复制 `.env.local.example` 为 `.env.local` 并填入你的 Supabase 凭证：

```bash
cp .env.local.example .env.local
```

编辑 `.env.local`：

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. 安装依赖并运行

```bash
pnpm install
pnpm dev
```

访问 http://localhost:3000

## 技术栈

- Next.js 15 (App Router)
- React 19
- TypeScript
- Tailwind CSS
- shadcn/ui
- Supabase (PostgreSQL + Auth)
- Zustand
- React Query

## 项目结构

```
app/              # Next.js App Router
components/       # React 组件
lib/              # 工具函数和客户端
types/            # TypeScript 类型
supabase/         # 数据库迁移
```

## 开发状态

✅ Phase 1: MVP Foundation
- 项目初始化
- Supabase 集成
- 用户认证
- 选题库 CRUD

## 下一步

- [ ] 笔记编辑器
- [ ] 模板系统
- [ ] AI 辅助功能
- [ ] 内容日历
- [ ] 移动端优化
