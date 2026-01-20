# 小红书内容创作助手 - 设计文档

**日期：** 2025-01-20
**版本：** 1.0
**状态：** 设计完成，待实施

---

## 项目概述

为小红书自媒体创作者打造的一站式内容辅助平台，目标用户为白领等购买力强的人群。

### 核心价值

- **选题无忧**：爆款选题收集与灵感管理
- **创作加速**：模板系统 + AI 辅助，快速生产高质量内容
- **运营提效**：内容日历 + 数据追踪，科学规划发布节奏
- **素材复用**：图片、配色、贴纸统一管理

---

## 一、整体架构

### 技术栈

| 层级 | 技术选型 |
|------|---------|
| 前端框架 | Next.js 15 (App Router) + React 19 |
| UI 组件 | shadcn/ui + Tailwind CSS |
| 状态管理 | Zustand (客户端) + React Query (服务端) |
| 数据库 | Supabase PostgreSQL |
| 认证 | Supabase Auth |
| 文件存储 | Supabase Storage |
| AI 集成 | 用户自备 API Key (OpenAI/Claude/文心) |
| 部署 | Vercel |

### 架构图

```
┌─────────────────────────────────────────────────────────┐
│                     用户界面层                           │
│  React 19 + Tailwind CSS + shadcn/ui                    │
│  (响应式设计，桌面端 + 移动端适配)                       │
└─────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────┐
│                     应用层                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │ 页面路由     │  │ API Routes   │  │ Server       │  │
│  │ (App Router) │  │              │  │ Actions      │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
└─────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────┐
│                     服务层                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │ AI 服务      │  │ 数据访问     │  │ 文件处理     │  │
│  │ (统一接口)   │  │ (Supabase)   │  │ (Storage)    │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
└─────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────┐
│                     数据层                               │
│  Supabase (PostgreSQL + Auth + Storage)                │
└─────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────┐
│                     外部服务                             │
│  AI API (用户自备 Key) + 小红书 API (未来)              │
└─────────────────────────────────────────────────────────┘
```

---

## 二、功能模块设计

### 2.1 选题库

**核心功能：**
- 快速收集灵感（标题、描述、参考链接、标签）
- 智能分类与标签管理
- 爆款笔记分析（输入链接自动提取结构）
- 全文搜索 + 多维度筛选
- 优先级与状态追踪

**交互流程：**
1. 首页"快速记录"按钮 → 弹窗收集
2. 选题列表 → 卡片式展示，拖拽排序
3. 点击选题 → 详情抽屉编辑

---

### 2.2 模板系统

**核心功能：**
- 20+ 预设模板（干货类、种草类、剧情类等）
- 封面生成器（拖拽式设计）
- 排版样式库（emoji 组合、分段格式）
- 自定义模板保存

**交互流程：**
1. 新建笔记 → 选择模板
2. 实时预览效果
3. 一键复制小红书格式

---

### 2.3 AI 辅助

**核心功能：**
- 标题生成（10 个爆款选项）
- 文案润色（语气优化）
- 话题推荐（智能标签）
- AI 图片生成
- 多模型切换

**交互流程：**
1. 编辑器选中文字 → "AI 润色"
2. 侧边栏展示结果
3. 点击应用或重新生成

---

### 2.4 内容日历

**核心功能：**
- 月历/周历视图
- 拖拽调整发布日期
- 状态追踪（草稿/审核/已发布）
- 数据概览

---

### 2.5 素材库

**核心功能：**
- 图片管理
- 贴纸素材
- 配色方案库
- 标签分类

---

## 三、数据模型

### 数据库表结构

```sql
-- 用户扩展信息
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  full_name TEXT,
  avatar_url TEXT,
  ai_provider TEXT,
  api_keys JSONB,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 选题表
CREATE TABLE topics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  reference_url TEXT,
  tags TEXT[],
  category TEXT,
  priority TEXT CHECK (priority IN ('high', 'medium', 'low')),
  status TEXT CHECK (status IN ('draft', 'used', 'archived')),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 笔记表
CREATE TABLE notes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) NOT NULL,
  topic_id UUID REFERENCES topics(id),
  title TEXT NOT NULL,
  content TEXT,
  cover_image_url TEXT,
  template_id UUID REFERENCES templates(id),
  tags TEXT[],
  status TEXT CHECK (status IN ('draft', 'scheduled', 'published')),
  scheduled_at TIMESTAMP,
  published_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 模板表
CREATE TABLE templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id),
  name TEXT NOT NULL,
  description TEXT,
  content_structure JSONB,
  cover_template JSONB,
  category TEXT,
  is_system BOOLEAN DEFAULT FALSE,
  use_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

-- AI 生成记录
CREATE TABLE ai_generations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) NOT NULL,
  note_id UUID REFERENCES notes(id),
  type TEXT CHECK (type IN ('title', 'content', 'image')),
  prompt TEXT,
  result TEXT,
  model TEXT,
  tokens_used INTEGER,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 素材表
CREATE TABLE assets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) NOT NULL,
  name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  type TEXT CHECK (type IN ('image', 'sticker', 'color')),
  tags TEXT[],
  created_at TIMESTAMP DEFAULT NOW()
);
```

### RLS 策略

所有表启用 Row Level Security，确保用户数据隔离：
- 用户只能读写自己的数据
- 系统模板 (`is_system = true`) 对所有用户可读

---

## 四、UI/UX 设计

### 视觉风格

**配色方案：**
- 主色：珊瑚粉 `#FF2442`
- 辅助色：柠檬黄 `#FFD234`、薄荷绿 `#00C8A0`
- 背景：纯白 `#FFFFFF` + 浅灰 `#F5F5F5`
- 文字：深灰 `#333333`、中灰 `#666666`
- 圆角：16px

**响应式断点：**
```css
sm:  640px  (手机横屏)
md:  768px  (平板竖屏)
lg:  1024px (平板横屏)
xl:  1280px (桌面)
```

### 布局适配

**桌面端 (≥ 768px)：**
- 左侧固定导航栏 (240px)
- 顶部工具栏
- 主内容区

**移动端 (< 768px)：**
- 底部导航栏 (60px)
- 顶部标题栏
- 全屏内容区

### 核心页面

| 页面 | 桌面端布局 | 移动端布局 |
|------|-----------|-----------|
| 首页 | 多列卡片网格 | 单列堆叠 |
| 选题库 | 三栏（分类+筛选+网格） | 横滚标签+单列+底部抽屉筛选 |
| 编辑器 | 三栏（大纲+编辑+AI） | 全屏编辑+底部/侧边抽屉 |
| 日历 | 月历视图 | 周/日视图 |
| 模板中心 | 3-4 列网格 | 2 列网格 |

### UX 优化

**全局快捷键：**
- `Cmd/Ctrl + N` - 新建笔记
- `Cmd/Ctrl + K` - 命令面板
- `Cmd/Ctrl + J` - AI 助手

**微交互：**
- 操作反馈 Toast（3 秒可撤销）
- 骨架屏加载状态
- 平滑过渡动画 (200ms)
- 乐观更新

**智能默认：**
- 自动应用上次模板
- 自动保存
- AI 实时建议

**空状态引导：**
- 友好的空状态文案
- 明确的行动引导

---

## 五、技术实现

### 项目结构

```
web-redbook/
├── app/                      # Next.js App Router
│   ├── (auth)/              # 认证页面
│   ├── (dashboard)/         # 主应用
│   │   ├── dashboard/
│   │   ├── topics/
│   │   ├── notes/
│   │   ├── calendar/
│   │   ├── templates/
│   │   └── settings/
│   ├── api/                 # API Routes
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── ui/                  # shadcn/ui
│   ├── dashboard/
│   ├── editor/
│   ├── ai/
│   └── features/
├── lib/
│   ├── supabase/
│   ├── ai/
│   └── utils.ts
├── hooks/
├── stores/
├── types/
└── public/
```

### AI 服务统一接口

```typescript
interface AIService {
  generateTitles(prompt: string): Promise<string[]>
  polishContent(content: string): Promise<string>
  suggestTags(content: string): Promise<string[]>
  generateImage(prompt: string): Promise<string>
}

// 支持多模型
class OpenAIService implements AIService { }
class ClaudeService implements AIService { }
class WenxinService implements AIService { }
```

### 安全措施

- API Key 加密存储（Supabase Vault）
- AI 调用通过 Server Actions
- RLS 策略数据隔离
- Zod 输入验证
- XSS/CSRF 防护

### 性能优化

- React Query 数据缓存
- 动态导入代码分割
- Next.js Image 优化
- Supabase Image CDN

---

## 六、部署方案

### 环境配置

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=

# 可选：内置 AI 服务
OPENAI_API_KEY=
```

### Vercel 部署

1. 连接 GitHub 仓库
2. 配置环境变量
3. 自动部署 + 预览环境
4. 自定义域名

### Supabase

- Supabase Cloud（免费版起步）
- 数据库迁移自动执行

---

## 七、测试策略

| 类型 | 工具 | 覆盖范围 |
|------|------|---------|
| 单元测试 | Vitest | 工具函数、AI 服务 |
| 组件测试 | Testing Library | 关键交互 |
| E2E 测试 | Playwright | 核心用户旅程 |

---

## 八、开发里程碑

### Phase 1: MVP 基础
- [ ] 项目初始化 + 基础 UI
- [ ] Supabase 集成 + 认证
- [ ] 选题库 CRUD
- [ ] 笔记编辑器基础功能

### Phase 2: 核心功能
- [ ] 模板系统
- [ ] AI 辅助集成
- [ ] 内容日历
- [ ] 移动端适配

### Phase 3: 完善体验
- [ ] 素材库
- [ ] 数据分析
- [ ] 导出/分享
- [ ] 性能优化

### Phase 4: 增值功能
- [ ] 小红书 API 集成
- [ ] 协作功能
- [ ] 付费订阅

---

## 九、未来扩展

- 小红书官方 API 集成（自动发布、数据回流）
- 多平台支持（抖音、B站等）
- 团队协作功能
- AI 训练（基于用户数据优化）
- 移动 App（React Native）

---

**文档结束**
