# 故事森林

故事森林是一个以“故事分享”为核心的全栈内容社区。项目同时支持小说阅读、代码交流、生活记录和随心随笔，用户可以注册登录、发布内容、收藏、评论、评分、上传头像，并通过作者主页和标签筛选继续探索内容。

项目由 React 前端、Express 后端、Prisma ORM 和 MySQL 数据库组成。前后端分离运行，前端通过 Vite 代理访问 `/api` 接口。

本文档以当前源码为准。前端页面、后端接口和管理员能力均保留在项目中，并通过 React Router 统一注册。

## 一、项目能力

### 内容板块

| 板块 | 地址 | 子分类 |
| --- | --- | --- |
| 首页 | `/` | 最新内容、精选内容、专区热门、优秀作者、公告 |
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
- 上传头像；配置对象存储后保存为 CDN 资源 URL，未配置时开发环境可回退为 Data URL
- 修改个人简介
- 查看自己的收藏列表
- 个人主页查看最近浏览历史
- 普通用户和管理员使用同一套登录入口，通过用户角色区分权限

### 管理能力

后端已经提供管理员专用能力：

- 创建、修改、删除公告
- 修改故事
- 删除故事
- 管理员接口由 JWT 和 `adminRequired` 中间件保护

前端已接入 `/admin` 管理工作台和管理员路由守卫，服务端仍会再次校验管理员角色。

## 二、技术栈

### 前端

- React 18
- TypeScript 5
- Vite 5
- React Router 6
- Axios
- Tailwind CSS 3
- PostCSS / Autoprefixer

### 主题与首页视觉

- 首页背景视频从视口顶部开始铺满，透明导航栏悬浮在视频上方，不额外预留顶部空白。
- 首页导航未滚动时保持透明，滚动后切换为深色半透明背景并增强文字对比度。
- 昼夜切换使用浏览器 View Transitions API 快照动画：新旧主题分别生成快照，新主题快照以点击位置为圆心通过 `clip-path` 圆形向外揭示，动画时长约 0.6 秒。
- 过渡期间圆内显示新主题、圆外保留旧主题，文字颜色与背景始终匹配，不会出现文字消失或对比度错位；不支持 View Transitions 的浏览器会直接切换主题。
- 主题选择保存在 `localStorage` 的 `story-forest-theme` 中，夜间模式使用黑灰色分层。

### 后端

- Node.js
- Express 4
- TypeScript
- Prisma 5
- MySQL 8.4（Docker 容器运行）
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
│   ├── scripts/
│   │   ├── backup-db.ps1          # 数据库备份、异地复制和失败告警
│   │   ├── restore-db-verify.ps1  # 隔离库恢复演练和结果校验
│   │   └── production-drill.ps1  # 隔离部署环境综合验证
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
├── docker-compose.yml                # MySQL 8.4
├── deploy/                           # Nginx、WAF 和对象存储生产基线
├── package.json                      # 根目录脚本
└── README.md
```

## 四、运行环境

建议环境：
- Node.js 18 或更高版本
- npm
- Docker Desktop
- MySQL 8.4（使用 Docker 时无需单独安装）
- SQLyog Community - 64 bit（可选，用于图形化查看和编辑数据库）

端口约定：

| 服务 | 地址 | 用途 |
| --- | --- | --- |
| 前端 | `http://localhost:5173` | Vite 开发服务器 |
| 后端 | `http://localhost:4000` | Express API |
| MySQL | `localhost:3306` | 数据库 |

SQLyog 连接信息：

| 项目 | 填写内容 |
| --- | --- |
| Host Address | `127.0.0.1` |
| Port | `3306` |
| User Name | `root` |
| Password | `storyforest` |
| Database | `storyforest` |

## 五、安装与启动
关于背景动态
git不能上传过大
新建目录 frontend/public/videos/
把视频文件放进去，重命名为 bg.mp4（名字必须一致，否则代码找不到）
如果视频不是 mp4，比如是 webm，要么转成 mp4


安装 Node.js
```
winget install OpenJS.NodeJS.LTS
```

1. 装 WSL2（Docker Desktop 的底座，必须先有）
以管理员身份打开 PowerShell（开始菜单搜 PowerShell → 右键 → 以管理员身份运行）：
```
wsl --install
wsl --update
```
装完会提示重启电脑，重启后继续。验证版本（要 ≥ 2.1.5）：
```
wsl --version
```
2. 装 Docker Desktop
方式一：winget 一条命令（推荐）
```
winget install Docker.DockerDesktop
```

方式二：官网下载安装包

去 https://www.docker.com/products/docker-desktop/ 下载 Docker Desktop Installer.exe，双击运行。安装向导里勾选 Use WSL 2 instead of Hyper-V，一路 Next。

安装模式选 per-user（当前用户）​ 即可，不需要管理员权限，装在你用户目录下。


3. 启动并验证

Docker Desktop 装完不会自动启动。从开始菜单搜 Docker 打开它，首次启动会让你接受服务条款（个人/小企业免费，点 Accept）。

等右下角鲸鱼图标变绿（引擎 running），再开一个 PowerShell 验证：
```
docker --version
docker run hello-world
```
能打印出 Hello from Docker! 就说明装好了。


国内访问 Docker Hub 慢或被墙导致的，镜像拉不下来。解决办法是给 Docker Desktop 配镜像加速器：

打开 Docker Desktop → 右上角设置（齿轮）→ Docker Engine
在 JSON 配置里加上 registry-mirrors：
```
json{
  "registry-mirrors": [
    "https://docker.m.daocloud.io"
  ]
}
```

点 Apply & Restart，重启后再跑一次 docker run hello-world



常见的问题

wsl --install 报错 / Docker 起不来：多半是 BIOS  virtualization 没开。进 BIOS（开机按 F2/Del）把 Intel Virtualization Technology 或 SVM Mode 设为 Enabled。
docker 命令识别不了：装完 Docker Desktop 要重开 PowerShell 才会把命令加进 PATH；还不行就确认 Docker Desktop 已经启动并且引擎是 running 状态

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

该命令会启动 `story-forest-db` 容器（MySQL 8.4），映射本机 `3306` 端口。

### 3. 配置后端环境变量

Windows PowerShell：

```powershell
Copy-Item backend/.env.example backend/.env
```

后端默认配置：

```env
DATABASE_URL="mysql://root:storyforest@localhost:3306/storyforest"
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

个人收藏和浏览历史使用 `ViewHistory` 数据表保存。部署新版本后需要执行：

```bash
cd backend
npm run prisma:deploy
```

登录用户打开故事详情时会更新最近浏览时间；未登录浏览不会写入个人历史。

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

### 7. 使用 SQLyog 查看数据库

1. 打开 **SQLyog Community - 64 bit**。
2. 点击左上角 **New…** 新建连接，填写：
   - **Name**：任意，例如 `story-forest`
   - **MySQL Host Address**：`127.0.0.1`
   - **User Name**：`root`
   - **Password**：`storyforest`
   - **Port**：`3306`
   - **Database(s)**：`storyforest`
3. 点击 **Connect** 连接。
4. 在左侧展开 `storyforest` → **Tables**，可看到以下数据表：

   | 表名 | 说明 |
   | --- | --- |
   | `Story` | 故事（`content` 是正文，`tags` 是 JSON 数组） |
   | `Author` | 作者 |
   | `User` | 用户 |
   | `Comment` | 评论 |
   | `Favorite` | 收藏 |
   | `Rating` | 评分 |
   | `ViewHistory` | 浏览历史 |
   | `Follow` | 作者关注 |
   | `Announcement` | 公告 |

5. 右键表 → **Open Table** 可直接浏览和编辑数据；或按 **F8** 打开 SQL 窗口执行查询，例如：

   ```sql
   SELECT id, slug, title, category, views FROM Story ORDER BY views DESC;
   ```

6. 编辑数据后保存，刷新页面即可看到变化。

## 六、根目录脚本

| 命令 | 作用 |
| --- | --- |
| `npm run install:all` | 安装前后端依赖 |
| `npm run db:up` | 启动 MySQL Docker 容器 |
| `npm run db:migrate` | 执行 Prisma 开发迁移 |
| `npm run db:seed` | 写入演示数据 |
| `npm run db:backup` | 创建数据库备份（早期 PostgreSQL 脚本，MySQL 下请使用 `mysqldump` 或 SQLyog 导出） |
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
| `npm run db:backup` | 创建 custom 格式数据库备份（PostgreSQL 脚本，MySQL 下未适配） |
| `npm run db:restore:verify` | 在指定数据库恢复并校验备份（PostgreSQL 脚本，MySQL 下未适配） |
| `npm run db:restore:drill` | 使用 `ISOLATED_DATABASE_URL` 执行隔离库恢复演练（PostgreSQL 脚本，MySQL 下未适配） |
| `npm run ops:production-drill` | 验证健康检查、对象存储、隔离恢复和告警 webhook（恢复步骤仍依赖 PostgreSQL 工具） |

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
| `/novels` | `NovelHub` | 小说分类和小说排行榜 |

已注册页面路由：

| 路由 | 页面组件 | 说明 |
| --- | --- | --- |
| `/story/:slug` | `StoryDetail` | 故事详情、收藏、评论、评分 |
| `/tag?tag=xxx` | `TagResults` | 标签筛选结果 |
| `/recommend` | `Recommend` | 推荐内容和排行榜 |
| `/code` | `CodeHub` | 代码分类内容 |
| `/life` | `TopicHub topic="life"` | 生活内容 |
| `/notes` | `TopicHub topic="notes"` | 随心随笔 |
| `/publish` | `Publish` | 登录用户发布故事 |
| `/profile` | `Profile` | 当前用户资料和作品 |
| `/author/:id` | `AuthorProfile` | 作者公开主页 |
| `/admin` | `AdminRoute` | 管理员工作台和权限守卫 |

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
| GET | `/admin/stories` | 管理员 | 获取待审核和已发布故事 |
| POST | `/admin/stories/bulk-status` | 管理员 | 批量发布或下架故事，最多 100 篇 |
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

### 资源上传接口

| 方法 | 路径 | 鉴权 | 说明 |
| --- | --- | --- | --- |
| POST | `/assets` | 登录 | 上传头像、封面或视频到对象存储并返回资源 URL |

### 管理员公告接口

| 方法 | 路径 | 鉴权 | 说明 |
| --- | --- | --- | --- |
| GET | `/admin/announcements` | 管理员 | 获取公告管理列表 |
| POST | `/admin/announcements` | 管理员 | 创建公告 |
| PUT | `/admin/announcements/:id` | 管理员 | 修改公告 |
| DELETE | `/admin/announcements/:id` | 管理员 | 删除公告 |

公告支持 `published=false` 草稿状态，以及可选的 `publishAt` 定时发布时间。公开公告接口只返回已发布且已到发布时间的公告。

## 九、数据库模型

### User

用户账户，保存用户名、邮箱、bcrypt 密码哈希、头像、简介和角色。角色目前约定为 `user` 或 `admin`。

### Author

作者公开资料。普通用户第一次发布故事时会自动创建或更新关联作者记录，保存作者名、头像、擅长类型、简介、评分和作品数。

### Story

核心内容模型，保存标题、摘要、正文、封面、分类、标签、字数、浏览量、评分、发布状态、精选状态和作者关系。标签 `tags` 在 MySQL 中以 JSON 数组存储，正文和封面等长文本字段使用 `LONGTEXT`。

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

1. 管理员工作台支持查看待审核和已发布故事，并执行发布、下架、编辑和删除操作。
2. 代码专区和生活专区的分类是独立 URL，但共用页面组件，不是每个分类一个 `.tsx` 文件。
3. `GET /stories/ranking` 主要按浏览量和评分排序；代码/生活专区支持通过 `sort` 参数由后端按更新、浏览、收藏和评论排序。
4. 未配置对象存储时，头像和封面仍会回退为 Data URL；生产环境必须配置 S3 兼容存储和 CDN。
5. 首页背景视频默认使用前端 `public` 资源，也可以通过 `VITE_HERO_VIDEO_URL` 配置对象存储或 CDN 地址。
6. Playwright 关键流程测试已加入；目前仍缺少更完整的单元测试和管理员端到端测试。
7. 后端 `tsconfig.json` 已移除新版 TypeScript 弃用的 `moduleResolution=node`、`baseUrl` 和未使用的路径别名配置。

## 十四、管理员工作台

管理员使用普通登录入口登录，登录后的 JWT 中包含 `role=admin` 时才可以访问 `/admin`。前端 `AdminRoute` 会检查当前用户角色，未登录或普通用户会被重定向到首页。

管理员工作台目前支持：

- 查看待审核和已发布故事
- 修改故事标题、简介和发布状态
- 发布或下架故事
- 删除故事
- 查看公告
- 编辑公告标题和内容
- 删除公告

后端对应接口由 `authRequired` 和 `adminRequired` 共同保护。生产环境仍应在服务端进行权限校验，不能只依赖前端路由守卫。

## 十五、后端排序和分页错误处理

故事列表支持后端排序参数：

```text
GET /api/stories?sort=updated
GET /api/stories?sort=views
GET /api/stories?sort=favorites
GET /api/stories?sort=comments
```

代码专区和生活专区会把排序请求直接传给后端，不再先加载多个分类后全部在浏览器中排序。排序栏请求失败时会显示“重新加载”，并通过 retry key 重新发起请求。

## 十六、对象存储

项目新增 S3 兼容对象存储适配层，支持 AWS S3、Cloudflare R2、MinIO 等兼容服务。后端接口为：

```text
POST /api/assets
```

请求体：

```json
{
	"dataUrl": "data:image/png;base64,...",
	"type": "avatar"
}
```

`type` 可选：`avatar`、`cover`、`video`。

当前接口使用 base64 JSON，单个资源最大 15MB；支持 JPEG、PNG、WebP、MP4、WebM 和 QuickTime。生产环境可通过 `CLAMSCAN_BIN` 启用 ClamAV 扫描，并通过 `CDN_PURGE_URL` 在上传后触发 CDN 缓存失效。大视频应改用预签名 URL 直传，不应简单放大 API 请求体限制。

相关环境变量：

```env
STORAGE_PROVIDER="s3"
STORAGE_BUCKET="story-forest"
STORAGE_REGION="auto"
STORAGE_ENDPOINT="https://your-s3-compatible-endpoint"
STORAGE_PUBLIC_BASE_URL="https://cdn.example.com"
AWS_ACCESS_KEY_ID="..."
AWS_SECRET_ACCESS_KEY="..."
```

未配置对象存储时，开发环境头像上传会回退为数据库 Data URL，以保持本地开发可用。生产环境必须配置对象存储后再上传头像、封面和视频，避免把大文件写入数据库。

## 十七、安全配置

后端已接入：

- Helmet 安全响应头
- `express-rate-limit` 全局请求限流
- `pino-http` 请求日志
- `CLIENT_ORIGIN` 白名单 CORS
- 非 GET 请求的 Origin 来源校验
- JWT Bearer 鉴权和管理员角色校验

可通过以下环境变量调整：

```env
RATE_LIMIT_MAX="300"
CLIENT_ORIGIN="http://localhost:5173,https://your-domain.example"
```

当前 JWT 通过 Authorization 请求头传递，不使用 Cookie，因此 CSRF 风险较低；来源校验仍作为额外保护。生产边缘配置示例见 `deploy/nginx/story-forest.conf`，包含 HTTPS、请求体大小和分层限流；WAF、IP/地区策略应在托管边缘层启用。

登录接口已增加独立限流，生产环境默认同一 IP 15 分钟最多尝试 10 次。可按部署规模调整：

```env
LOGIN_RATE_LIMIT_WINDOW_MS="900000"
LOGIN_RATE_LIMIT_MAX="10"
```

管理员公告、故事发布状态变更、故事删除和资源上传会写入结构化审计日志；当前日志由 `pino-http` 输出，生产环境应转发到集中日志平台并设置保留周期与告警规则。

## 十八、数据库迁移、备份和 seed 保护

开发迁移和 seed 会执行具有破坏性的数据库操作。项目新增 `backend/scripts/assert-dev-db.cjs`：

- 生产环境默认拒绝 `prisma migrate dev`
- 生产环境默认拒绝 `seed`
- 生产环境连接本机数据库时拒绝执行
- 只有显式设置 `ALLOW_DESTRUCTIVE_DB_COMMANDS=true` 才允许例外操作

> 说明：`backend/scripts/backup-db.ps1`、`restore-db-verify.ps1`、`production-drill.ps1` 是早期基于 PostgreSQL 工具（`pg_dump` / `pg_restore` / `psql`）的运维脚本，当前数据库已切换为 MySQL，这些脚本尚未适配，不能直接用于 MySQL 数据库。

MySQL 本地备份可直接使用容器内的 `mysqldump`：

```powershell
docker exec story-forest-db mysqldump -uroot -pstoryforest storyforest > story-forest-backup.sql
```

也可以在 SQLyog 中右键数据库 → **Backup Database As SQL Dump…** 导出备份。生产环境应配置定时任务、异地复制和失败告警，不要只依赖本地备份文件。

恢复演练应使用隔离的 MySQL 数据库，不要在包含真实数据的库上直接覆盖恢复。

## 十九、Playwright 端到端测试

前端已加入 Playwright 配置和测试，覆盖：

- 登录并进入个人主页
- 从故事详情点击标签并打开标签筛选页
- 代码专区切换浏览量排序并确认请求包含 `sort=views`
- 登录用户打开发布页面
- 从故事详情进入作者主页
- 未登录用户不能访问管理员接口或上传资源
- 管理员可以打开故事审核工作台

首次安装浏览器：

```bash
cd frontend
npx playwright install chromium
```

运行测试前需要启动数据库、后端和前端：

```bash
cd frontend
npm run test:e2e
```

可用环境变量覆盖测试账号和地址：

```powershell
$env:E2E_BASE_URL="http://localhost:5173"
$env:E2E_ACCOUNT="admin@storyforest.local"
$env:E2E_PASSWORD="admin123"
npm run test:e2e
```

测试账号只应用于本地或专用测试数据库，不能使用生产账号。

## 二十、生产演练

在隔离部署环境设置以下变量后执行综合验证。脚本不会读取或打印生产密钥；上传检查使用专用测试账号令牌，恢复目标必须是隔离数据库：

```powershell
$env:DRILL_API_BASE_URL="https://staging.example.com"
$env:ISOLATED_DATABASE_URL="mysql://root:storyforest@localhost:3306/storyforest_drill"
$env:DRILL_BACKUP_FILE=".\backups\story-forest-latest.dump"
$env:DRILL_AUTH_TOKEN="<staging-admin-token>"
$env:BACKUP_ALERT_WEBHOOK="https://alerts.example.com/hooks/story-forest"
npm run ops:production-drill --prefix backend
```

演练会记录 API 健康检查、对象存储上传、隔离库恢复和告警 webhook 的通过/失败状态与耗时。未设置令牌或 webhook 时对应检查会标记为跳过；生产发布前应要求这些检查全部通过。

> 注意：生产演练脚本中的隔离库恢复步骤仍调用 PostgreSQL 的 `restore-db-verify.ps1`（依赖 `psql`/`pg_restore`），切换到 MySQL 后需要先改为 MySQL 恢复方式才能执行完整演练。

## 二十一、后续方向

- 补充更完整的单元测试和管理员端到端测试
