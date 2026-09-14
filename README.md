# 故事森林（动态版）

把原静态网站升级为全栈应用：**React + Vite + TypeScript** 前端，**Node + Express + Prisma + PostgreSQL** 后端，用户系统、收藏、评论、评分全部走数据库。

## 目录结构

```
story-forest/
├── backend/                # 后端 API
│   ├── prisma/
│   │   ├── schema.prisma   # 数据库模型
│   │   └── seed.ts         # 故事数据导入脚本
│   ├── src/
│   │   ├── controllers/    # 业务逻辑（auth/story/favorite/comment）
│   │   ├── middleware/     # JWT 鉴权
│   │   ├── lib/prisma.ts   # Prisma 客户端单例
│   │   ├── routes/index.ts # API 路由
│   │   └── server.ts       # Express 入口
│   ├── .env.example        # 复制为 .env
│   └── package.json
├── frontend/               # 前端
│   ├── public/
│   │   ├── images/         # 已从原静态站迁移的图片（50 张）
│   │   └── audio/          # 背景音乐
│   ├── src/
│   │   ├── components/     # Navbar / Footer / StoryCard / MusicPlayer / AuthModal
│   │   ├── pages/         # Home / StoryDetail / Category / Recommend / Publish
│   │   ├── services/       # api.ts / auth.tsx
│   │   ├── styles/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── tailwind.config.js
│   ├── vite.config.ts
│   └── package.json
├── docker-compose.yml      # 本地 PostgreSQL
├── package.json            # 根脚本（一键安装/启动）
└── README.md
```

## 技术栈

- 前端：React 18 + Vite 5 + TypeScript + Tailwind CSS + React Router
- 后端：Express 4 + Prisma 5 + TypeScript + JWT + bcryptjs + zod
- 数据库：PostgreSQL 16（本地用 Docker 启动）

## 启动指南（本地开发）

### 1. 准备环境

需要先安装：Node 18+、Docker（或本地已有的 PostgreSQL 16+）。

### 2. 一键安装依赖

在 `story-forest/` 目录下：

```bash
npm run install:all
```

### 3. 启动 PostgreSQL

```bash
npm run db:up          # docker compose up -d
```

### 4. 配置后端环境变量

```bash
cp backend/.env.example backend/.env   # Windows 用 copy
```

打开 `backend/.env`，按需修改 `JWT_SECRET`、`DATABASE_URL`。

### 5. 生成 Prisma 客户端 + 数据库迁移 + 写入种子数据

```bash
cd backend
npm run prisma:generate    # 生成 @prisma/client
npm run prisma:migrate     # 创建表（首次会创建 migrations 目录）
npm run seed               # 写入 11 个故事 + 6 个作者 + 1 个演示账号
```

> seed 脚本会尝试从 `../../story/story-N.html` 抽取正文段落。如果原始静态目录不存在，会回退到摘要作为正文。

### 6. 启动后端

```bash
npm run dev               # http://localhost:4000
```

### 7. 启动前端（另开终端）

```bash
cd ../frontend
npm run dev               # http://localhost:5173
```

前端通过 Vite 代理把 `/api` 转发到 `http://localhost:4000`，无需在浏览器里写后端地址。

## 演示账号

seed 脚本会创建一个管理员账号：

- 邮箱：`admin@storyforest.local`
- 密码：`admin123`

也可以在前端注册新账号。

## 已迁移的内容

- 50 张图片（`/images/1.jpg` ~ `49.jpg` + `主.jpg`）
- 2 段背景音乐（`/audio/bgm1.mp3`、`bgm2.mp3`）
- 11 个故事（标题、作者、分类、标签、封面、评分、浏览量、正文）

## 主要 API

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/health` | 健康检查 |
| GET | `/api/stories` | 故事列表（支持分页、分类、搜索） |
| GET | `/api/stories/ranking` | 按真实阅读量返回阅读排行榜 |
| GET | `/api/stories/:slug` | 故事详情（含正文+评论） |
| POST | `/api/stories` | 登录用户发布故事 |
| GET | `/api/categories` | 分类列表 |
| GET | `/api/authors` | 作者列表 |
| POST | `/api/auth/register` | 注册 |
| POST | `/api/auth/login` | 登录（返回 JWT） |
| GET | `/api/auth/me` | 当前用户信息 |
| POST | `/api/stories/:slug/favorite` | 收藏 |
| DELETE | `/api/stories/:slug/favorite` | 取消收藏 |
| GET | `/api/favorites` | 我的收藏 |
| GET/POST | `/api/stories/:slug/comments` | 评论列表 / 发表评论 |
| POST | `/api/stories/:slug/rate` | 评分（1~5） |

## 与原静态站的差异

| 维度 | 原静态站 | 动态版 |
| --- | --- | --- |
| 用户系统 | localStorage 模拟 | JWT + bcrypt，存数据库 |
| 故事数据 | HTML 内嵌 JS 数组 | PostgreSQL 表 |
| 故事正文 | 每篇独立 HTML 文件 | `Story.content` 字段，按段渲染 |
| 收藏/评论/评分 | 无 | API + 数据库持久化 |
| 路由 | 多个 HTML 文件跳转 | React Router SPA |
| 样式 | Tailwind CDN + 自定义 CSS | Tailwind 工程化 |

## 后续可扩展

- 接入 CMS 后台（管理故事/作者）
- 阅读历史、订阅推送
- 全文搜索（PostgreSQL 全文索引 / Meilisearch）
- 部署到 Vercel（前端）+ Render/Railway（后端）+ Neon/Supabase（数据库）
