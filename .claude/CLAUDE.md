# 小红书内容创作助手

一个为小红书自媒体创作者打造的一站式内容辅助平台。

---

## 项目概述

**目标用户：** 小红书创作者，特别是白领等购买力强的人群

**核心价值：**
- 💡 选题库 - 爆款选题收集与灵感管理
- 📝 模板系统 - 笔记模板与封面生成
- ⚡ AI 辅助 - 标题生成、文案润色、话题推荐
- 📅 内容日历 - 发布计划与状态追踪
- 🖼️ 素材库 - 图片、配色、贴纸管理

---

## 技术栈

| 类别 | 技术 |
|------|------|
| 前端框架 | Next.js 15 (App Router) + React 19 |
| UI 组件 | shadcn/ui + Tailwind CSS |
| 状态管理 | Zustand + React Query |
| 数据库 | Supabase PostgreSQL |
| 认证 | Supabase Auth |
| 存储 | Supabase Storage |
| AI 集成 | 用户自备 API Key (OpenAI/Claude/文心) |
| 部署 | Vercel |

---

## 设计文档

完整的设计文档位于：`docs/plans/2025-01-20-xiaohongshu-content-creator-design.md`

包含内容：
- 整体架构设计
- 功能模块详细说明
- 数据模型设计
- UI/UX 规范（含移动端适配）
- 技术实现细节
- 安全与性能优化
- 部署方案

---

## 快速开始

### 环境要求

- Node.js 18+
- pnpm/npm/yarn

### 安装依赖

```bash
pnpm install
```

### 环境变量

创建 `.env.local`：

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 运行开发服务器

```bash
pnpm dev
```

访问 http://localhost:3000

---

## 项目结构

```
web-redbook/
├── app/              # Next.js App Router 页面
├── components/       # React 组件
├── lib/              # 工具函数和服务
├── hooks/            # 自定义 Hooks
├── stores/           # Zustand 状态管理
├── types/            # TypeScript 类型
├── docs/             # 项目文档
└── public/           # 静态资源
```

---

## 开发状态

### 已完成
- ✅ 项目调研与需求分析
- ✅ 技术方案设计
- ✅ 数据模型设计
- ✅ UI/UX 设计
- ✅ 设计文档编写

### 进行中
- 🚧 项目初始化

### 计划中
- 📋 MVP 基础功能开发
- 📋 AI 辅助功能集成
- 📋 移动端适配

---

## 关键特性

### 响应式设计
- 桌面端：侧边导航 + 三栏布局
- 移动端：底部导航 + 抽屉交互

### AI 集成
- 用户自备 API Key（无额外成本）
- 支持多模型切换（OpenAI/Claude/文心）
- AI 调用通过 Server Actions（安全）

### 数据安全
- Supabase RLS 策略数据隔离
- API Key 加密存储
- 所有输入验证

---

## 常用命令

```bash
# 开发
pnpm dev

# 构建
pnpm build

# 测试
pnpm test

# Lint
pnpm lint
```

---

## 资源链接

- [Next.js 文档](https://nextjs.org/docs)
- [Supabase 文档](https://supabase.com/docs)
- [shadcn/ui 文档](https://ui.shadcn.com)
- [Tailwind CSS 文档](https://tailwindcss.com/docs)

---

## 许可证

MIT
