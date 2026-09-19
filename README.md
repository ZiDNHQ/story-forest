# 故事森林

故事森林是一个以“故事分享”为核心的全栈内容社区。项目同时支持小说阅读、代码交流、生活记录和随心随笔，用户可以注册登录、发布内容、收藏、评论、评分、上传头像，并通过作者主页和标签筛选继续探索内容。

项目由 React 前端、Express 后端、Prisma ORM 和 PostgreSQL 数据库组成。前后端分离运行，前端通过 Vite 代理访问 `/api` 接口。

## 一、项目能力

### 内容板块

| 板块 | 地址 | 子分类 |
| --- | --- | --- |
| 首页 | `/` | 最新内容、精选内容、专区热门、阅读排行榜、优秀作者、公告 |
| 小说专区 | `/novels` | 科幻、悬疑、言情、历史、冒险 |
| 代码专区 | `/code` | 前端开发、后端开发、实用软件、开源项目 |
| 生活专区 | `/life` | 生活日常、旅行见闻、美食记录、学习笔记、职业经验 |
| 随心随笔 | `/notes` | 随心随笔 |
| 推荐 | `/recommend` | 分类筛选、阅读排行榜 |

代码和生活子分类通过查询参数访问，例如：

```text
/code?cat=前端开发
/code?cat=开源项目
/life?cat=旅行见闻
/life?cat=美食记录
```

这些地址可以单独刷新和分享，但当前由 `CodeHub.tsx` 或 `TopicHub.tsx` 统一渲染，并不是每个分类一个独立的 React 文件。

### 故事互动

- 浏览故事正文并自动累计浏览量
- 登录后收藏或取消收藏
- 登录后发表评论
- 登录后提交 1 到 5 分评分
- 点击作者头像进入作者主页
- 作者主页展示作者资料、作品列表和作品总浏览量
- 点击标签进入 `/tag?tag=标签名` 筛选页
- 首页和专区支持“综合、更新、浏览、点赞、评论”排序
- 搜索支持故事标题、简介、分类、标签和作者名称

### 用户能力

- 使用用户名或邮箱登录
- 注册新用户
- JWT 登录状态保持 7 天，具体由环境变量控制
- 个人主页查看自己发布的内容和总浏览量
- 上传头像，头像以 Data URL 形式保存到数据库
- 修改个人简介
- 查看自己的收藏列表
- 普通用户和管理员使用同一套登录入口，通过用户角色区分权限

### 管理能力

后端已经提供管理员专用能力：

- 创建、修改、删除公告
- 修改故事
- 删除故事
- 管理员接口由 JWT 和 `adminRequired` 中间件保护

当前需要注意：后端管理员 API 已实现，但前端 `App.tsx` 尚未注册 `/admin` 页面。管理员用户虽然会在顶部看到“管理”入口，但目前还没有对应的前端管理工作台页面。

## 二、技术栈

### 前端

- React 18
- TypeScript 5
- Vite 5
- React Router 6
- Axios
- Tailwind CSS 3
- PostCSS / Autoprefixer

### 后端

- Node.js
- Express 4
- TypeScript
- Prisma 5
- PostgreSQL 16
- JWT
- bcryptjs
- Zod
- CORS

## 三、目录结构

```text
story-forest/
├── backend/
│   ├── prisma/
│   │   ├── migrations/              # Prisma 数据库迁移
│   │   ├── schema.prisma            # 数据模型
│   │   ├── seed.ts                  # 演示数据初始化
│   │   ├── story-content.json       # 故事正文数据
│   │   └── extract-content.cjs      # 内容提取辅助脚本
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── authController.ts    # 注册、登录、当前用户、资料修改
│   │   │   ├── storyController.ts   # 故事、作者、分类、排行榜、公告查询
│   │   │   ├── commentController.ts # 评论和评分
│   │   │   ├── favoriteController.ts# 收藏
│   │   │   └── adminController.ts   # 管理员公告操作
│   │   ├── lib/prisma.ts            # Prisma 单例
│   │   ├── middleware/
│   │   │   ├── auth.ts              # JWT 必须登录/可选登录
│   │   │   └── admin.ts             # 管理员角色检查
│   │   ├── routes/index.ts          # API 路由汇总
│   │   └── server.ts                # Express 服务入口
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── public/
│   │   ├── images/                  # 封面、头像、静态图片
│   │   ├── audio/                   # 背景音乐
│   │   └── videos/                  # 首页背景视频
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.tsx           # 顶部导航、搜索、用户入口
│   │   │   ├── Footer.tsx           # 页脚
│   │   │   ├── StoryCard.tsx        # 故事卡片
│   │   │   ├── StoryMetrics.tsx     # 统一浏览量/评分图标数据
│   │   │   ├── StorySortBar.tsx     # 排序栏
│   │   │   ├── AuthModal.tsx        # 登录注册弹窗
│   │   │   ├── MusicPlayer.tsx      # 背景音乐播放器
│   │   │   ├── VideoBackground.tsx  # 视频背景组件
│   │   │   └── StoryCardSkeleton.tsx# 加载占位卡片
│   │   ├── pages/
│   │   │   ├── Home.tsx             # 首页
│   │   │   ├── StoryDetail.tsx       # 故事详情和评论
│   │   │   ├── AuthorProfile.tsx     # 作者主页
│   │   │   ├── TagResults.tsx        # 标签筛选页
│   │   │   ├── Recommend.tsx         # 推荐和排行榜
│   │   │   ├── NovelHub.tsx          # 小说专区
│   │   │   ├── CodeHub.tsx           # 代码专区
│   │   │   ├── TopicHub.tsx          # 生活专区/随心随笔
│   │   │   ├── Publish.tsx           # 发布故事
│   │   │   └── Profile.tsx           # 个人主页
│   │   ├── data/categories.ts        # 内容分类配置
│   │   ├── services/api.ts           # Axios API 封装和 TypeScript 类型
│   │   ├── services/auth.tsx         # AuthProvider 和登录状态
│   │   ├── styles/index.css          # 全局样式和动画
│   │   ├── App.tsx                   # React 路由
│   │   └── main.tsx                  # React 入口
│   ├── index.html
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   ├── package.json
│   └── tsconfig.json
├── docker-compose.yml                # PostgreSQL 16
├── package.json                      # 根目录脚本
└── README.md
```

## 四、运行环境

建议环境：

- Node.js 18 或更高版本
- npm
- Docker Desktop
- PostgreSQL 16（使用 Docker 时无需单独安装）

端口约定：

| 服务 | 地址 | 用途 |
| --- | --- | --- |
| 前端 | `http://localhost:5173` | Vite 开发服务器 |
| 后端 | `http://localhost:4000` | Express API |
| PostgreSQL | `localhost:5432` | 数据库 |

## 五、安装与启动

### 1. 安装依赖

在项目根目录执行：

```bash
npm run install:all
```

也可以分别安装：

```bash
cd backend
npm install

cd ../frontend
npm install
```

### 2. 启动数据库

```bash
npm run db:up
```

该命令会启动 `story-forest-db` 容器，映射本机 `5432` 端口。

### 3. 配置后端环境变量

Windows PowerShell：

```powershell
Copy-Item backend/.env.example backend/.env
```

后端默认配置：

```env
DATABASE_URL="postgresql://storyforest:storyforest@localhost:5432/storyforest?schema=public"
JWT_SECRET="change-me-to-a-random-secret-in-production"
JWT_EXPIRES_IN="7d"
PORT=4000
CLIENT_ORIGIN="http://localhost:5173"
```

生产环境必须修改 `JWT_SECRET` 和数据库密码，不能继续使用示例密钥。

### 4. 初始化 Prisma 和数据库

```bash
cd backend
npm run prisma:generate
npm run prisma:deploy
npm run seed
```

首次开发也可以使用：

```bash
npm run prisma:migrate
```

`seed` 会清空开发数据库中的评论、评分、收藏、故事、作者和用户，再写入演示数据。不要在包含真实用户数据的数据库上直接执行 seed。

### 5. 启动后端

新开终端：

```bash
cd backend
npm run dev
```

成功后访问：

```text
http://localhost:4000/api/health
```

### 6. 启动前端

再开一个终端：

```bash
cd frontend
npm run dev
```

访问：

```text
http://localhost:5173
```

前端 `vite.config.ts` 会把 `/api` 代理到 `http://localhost:4000`。如果出现 `EADDRINUSE`，说明目标端口已经被其他进程占用，不要重复启动同一个后端实例。

## 六、根目录脚本

| 命令 | 作用 |
| --- | --- |
| `npm run install:all` | 安装前后端依赖 |
| `npm run db:up` | 启动 PostgreSQL Docker 容器 |
| `npm run db:migrate` | 执行 Prisma 开发迁移 |
| `npm run db:seed` | 写入演示数据 |
| `npm run dev:backend` | 从根目录启动后端开发服务 |
| `npm run dev:frontend` | 从根目录启动前端开发服务 |

后端脚本：

| 命令 | 作用 |
| --- | --- |
| `npm run dev` | `tsx watch` 开发模式 |
| `npm run build` | Prisma generate + TypeScript 编译 |
| `npm run start` | 启动编译后的 `dist/server.js` |
| `npm run prisma:generate` | 生成 Prisma Client |
| `npm run prisma:migrate` | 创建开发迁移 |
| `npm run prisma:deploy` | 部署已有迁移 |
| `npm run seed` | 执行种子脚本 |

前端脚本：

| 命令 | 作用 |
| --- | --- |
| `npm run dev` | 启动 Vite 开发服务器 |
| `npm run build` | TypeScript 检查并构建生产文件 |
| `npm run preview` | 预览生产构建结果 |

## 七、前端路由

| 路由 | 页面 | 说明 |
| --- | --- | --- |
| `/` | `Home` | 首页内容门户 |
| `/story/:slug` | `StoryDetail` | 故事详情、收藏、评论、评分 |
| `/tag?tag=xxx` | `TagResults` | 标签筛选结果 |
| `/recommend` | `Recommend` | 推荐内容和排行榜 |
| `/novels` | `NovelHub` | 小说分类和小说排行榜 |
| `/code` | `CodeHub` | 代码分类内容 |
| `/life` | `TopicHub topic="life"` | 生活内容 |
| `/notes` | `TopicHub topic="notes"` | 随心随笔 |
| `/publish` | `Publish` | 登录用户发布故事 |
| `/profile` | `Profile` | 当前用户资料和作品 |
| `/author/:id` | `AuthorProfile` | 作者公开主页 |

顶部导航提供代码专区和生活专区的悬停下拉菜单，子菜单通过 `?cat=` 选择对应分类。移动端导航会展开同样的子分类链接。

## 八、后端 API

所有接口都挂载在 `/api` 下。

### 公共内容接口

| 方法 | 路径 | 鉴权 | 说明 |
| --- | --- | --- | --- |
| GET | `/health` | 无 | 健康检查 |
| GET | `/stories` | 无 | 故事列表，支持 `page`、`limit`、`category`、`tag`、`q` |
| GET | `/stories/ranking` | 无 | 按浏览量、评分返回排行榜 |
| GET | `/stories/:slug` | 可选 | 故事详情，登录后返回当前用户收藏状态 |
| GET | `/categories` | 无 | 分类及作品数量 |
| GET | `/authors` | 无 | 作者列表 |
| GET | `/authors/:id` | 无 | 作者资料、作品和总浏览量 |
| GET | `/announcements` | 无 | 已发布公告 |

`GET /stories` 的列表项包含：

- 故事基本信息：标题、摘要、封面、分类、标签、字数
- 统计信息：浏览量、评分、评分人数
- 排序信息：`createdAt`
- 互动统计：`_count.favorites`、`_count.comments`
- 作者简要信息：作者 ID 和名称

### 故事和互动接口

| 方法 | 路径 | 鉴权 | 说明 |
| --- | --- | --- | --- |
| POST | `/stories` | 登录 | 发布故事 |
| PUT | `/stories/:slug` | 管理员 | 修改故事 |
| DELETE | `/stories/:slug` | 管理员 | 删除故事 |
| GET | `/stories/:slug/comments` | 无 | 获取评论 |
| POST | `/stories/:slug/comments` | 登录 | 发表评论，最多 500 字 |
| POST | `/stories/:slug/rate` | 登录 | 评分 1 到 5，支持重复评分更新 |
| POST | `/stories/:slug/favorite` | 登录 | 收藏故事 |
| DELETE | `/stories/:slug/favorite` | 登录 | 取消收藏 |
| GET | `/favorites` | 登录 | 当前用户收藏列表 |

### 认证和个人资料接口

| 方法 | 路径 | 鉴权 | 说明 |
| --- | --- | --- | --- |
| POST | `/auth/register` | 无 | 注册，用户名至少 2 位，密码至少 6 位 |
| POST | `/auth/login` | 无 | 使用用户名或邮箱登录 |
| GET | `/auth/me` | 登录 | 获取当前用户 |
| PUT | `/auth/me` | 登录 | 修改头像和个人简介 |
| GET | `/profile` | 登录 | 获取当前作者资料、作品和总浏览量 |

### 管理员公告接口

| 方法 | 路径 | 鉴权 | 说明 |
| --- | --- | --- | --- |
| GET | `/admin/announcements` | 管理员 | 获取公告管理列表 |
| POST | `/admin/announcements` | 管理员 | 创建公告 |
| PUT | `/admin/announcements/:id` | 管理员 | 修改公告 |
| DELETE | `/admin/announcements/:id` | 管理员 | 删除公告 |

## 九、数据库模型

### User

用户账户，保存用户名、邮箱、bcrypt 密码哈希、头像、简介和角色。角色目前约定为 `user` 或 `admin`。

### Author

作者公开资料。普通用户第一次发布故事时会自动创建或更新关联作者记录，保存作者名、头像、擅长类型、简介、评分和作品数。

### Story

核心内容模型，保存标题、摘要、正文、封面、分类、标签、字数、浏览量、评分、发布状态、精选状态和作者关系。

### Favorite

用户与故事的收藏关联。同一用户不能重复收藏同一故事。

### Comment

评论内容及其用户、故事关联，删除用户或故事时会级联删除相关记录。

### Rating

用户对故事的 1 到 5 分评分。同一用户对同一故事只能有一条评分记录，重复评分会更新原记录。

### Announcement

公告标题、内容、发布状态及创建/更新时间。

关系概览：

```text
User 1 ── 0..1 Author
User 1 ── * Favorite * ── 1 Story
User 1 ── * Comment  * ── 1 Story
User 1 ── * Rating   * ── 1 Story
Author 1 ── * Story
```

## 十、认证和权限流程

1. 用户提交登录或注册表单。
2. 后端使用 Zod 校验数据。
3. 注册密码使用 bcryptjs 哈希后保存。
4. 登录成功后签发 JWT。
5. 前端将 JWT 保存到 `localStorage.token`。
6. Axios 请求拦截器自动添加 `Authorization: Bearer <token>`。
7. `authRequired` 验证必须登录的接口。
8. `adminRequired` 检查 JWT 中的 `role` 是否为 `admin`。

前端 `AuthProvider` 负责初始化登录状态、登录、注册、退出和刷新当前用户。

## 十一、种子数据和真实数据注意事项

`backend/prisma/seed.ts` 当前包含早期演示故事、作者和管理员账号。执行 seed 会清空开发数据库中的用户、作者、故事、评论、评分和收藏，因此：

- 只应在本地开发数据库运行
- 不要用 seed 覆盖真实环境
- 如果页面出现旧的演示故事，通常是数据库仍然存在种子数据，而不是前端标签筛选错误
- 修改 Prisma schema 后，需要重新生成 Prisma Client，并根据环境执行迁移

当前演示管理员账号由 seed 创建：

```text
邮箱：admin@storyforest.local
密码：admin123
```

生产环境必须立即修改或删除该账号，并更换 JWT 密钥。

## 十二、验证命令

前端构建：

```bash
cd frontend
npm run build
```

后端类型检查：

```bash
cd backend
npx tsc --noEmit
```

接口健康检查：

```text
GET http://localhost:4000/api/health
```

建议每次修改以下内容后执行验证：

- 修改 React 页面或组件：运行 `frontend/npm run build`
- 修改后端控制器或路由：运行 `backend/npx tsc --noEmit`
- 修改 Prisma schema：运行 `prisma generate` 和对应迁移
- 修改登录、收藏、评论、评分：同时检查 JWT 和数据库接口

## 十三、当前已知事项

1. 管理员后端接口已经存在，但前端 `/admin` 管理页面尚未接入路由。
2. 代码专区和生活专区的分类是独立 URL，但共用页面组件，不是每个分类一个 `.tsx` 文件。
3. `GET /stories/ranking` 当前主要按浏览量和评分排序；代码/生活专区的“点赞”和“评论”排序在前端使用列表返回的 `_count` 数据完成。
4. 头像采用 Data URL 保存，适合开发和小规模使用；生产环境建议改为对象存储或文件存储。
5. 首页背景视频、图片和音乐属于前端 `public` 静态资源，部署时需要一起发布。
6. 当前没有自动化单元测试或端到端测试，主要通过 TypeScript 构建、接口检查和浏览器手动验证。

## 十四、后续建议

- 增加真正的管理员前端工作台和管理员路由守卫
- 为故事列表增加后端排序参数，减少前端一次性加载后的排序成本
- 为分页列表补充统一的加载失败和重试状态
- 将头像、封面和视频迁移到对象存储
- 增加 Playwright 端到端测试，覆盖登录、发布、标签筛选、作者主页和排序
- 生产环境增加日志、限流、CSRF/CORS 策略和数据库备份
- 为数据库迁移和 seed 增加明确的开发/生产保护机制
