import { Request, Response } from "express";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import prisma from "../lib/prisma";

const contentCategories = [
  "科幻", "悬疑", "言情", "历史", "冒险",
  "前端开发", "后端开发", "实用软件", "开源项目",
  "生活日常", "旅行见闻", "美食记录", "学习笔记", "职业经验", "随心随笔",
] as const;

const createStorySchema = z.object({
  title: z.string().trim().min(2, "标题至少 2 个字符").max(80),
  summary: z.string().trim().min(10, "简介至少 10 个字符").max(300),
  category: z.enum(contentCategories),
  tags: z.array(z.string().trim().min(1).max(20)).max(8).default([]),
  coverImage: z.string().trim().max(12_000_000).default("/images/主.jpg"),
  content: z.string().trim().min(20, "正文至少 20 个字符").max(100000),
});

const updateStorySchema = createStorySchema.partial().extend({ published: z.boolean().optional() });

// GET /api/stories?page=1&limit=12&category=科幻&q=关键词&sort=updated|views|favorites|comments
export async function listStories(req: Request, res: Response) {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 12));
  const category = req.query.category as string | undefined;
  const q = req.query.q as string | undefined;
  const tag = req.query.tag as string | undefined;
  const sort = req.query.sort as string | undefined;

  const where: Prisma.StoryWhereInput = { published: true };
  if (category && category !== "全部") where.category = category;
  if (tag) where.tags = { array_contains: tag };
  if (q) {
    where.OR = [
      { title: { contains: q } },
      { summary: { contains: q } },
      { category: { contains: q } },
      { tags: { array_contains: q } },
      { author: { is: { name: { contains: q } } } },
    ];
  }

  const orderBy: Prisma.StoryOrderByWithRelationInput[] = sort === "updated"
    ? [{ createdAt: "desc" }, { id: "desc" }]
    : sort === "views"
      ? [{ views: "desc" }, { id: "desc" }]
      : sort === "favorites"
        ? [{ favorites: { _count: "desc" } }, { id: "desc" }]
        : sort === "comments"
          ? [{ comments: { _count: "desc" } }, { id: "desc" }]
          : [{ featured: "desc" }, { views: "desc" }, { id: "desc" }];

  const [items, total] = await Promise.all([
    prisma.story.findMany({
      where,
      select: storyListSelect,
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.story.count({ where }),
  ]);

  return res.json({
    items,
    page,
    limit,
    total,
    pages: Math.ceil(total / limit),
  });
}

// GET /api/admin/stories
export async function adminListStories(req: Request, res: Response) {
  const items = await prisma.story.findMany({
    select: { ...storyListSelect, published: true, updatedAt: true },
    orderBy: [{ published: "asc" }, { updatedAt: "desc" }, { id: "desc" }],
    take: 100,
  });
  return res.json({ items });
}

export async function bulkUpdateStoryStatus(req: Request, res: Response) {
  const parsed = z.object({
    storyIds: z.array(z.number().int().positive()).min(1).max(100),
    published: z.boolean(),
  }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "批量审核参数不正确" });

  const result = await prisma.story.updateMany({
    where: { id: { in: parsed.data.storyIds } },
    data: { published: parsed.data.published },
  });
  req.log.info({ action: parsed.data.published ? "story.bulk_publish" : "story.bulk_unpublish", adminUserId: req.user?.userId, storyIds: parsed.data.storyIds, count: result.count }, "admin audit");
  return res.json({ updated: result.count });
}

// GET /api/stories/ranking
export async function rankingStories(req: Request, res: Response) {
  const limit = Math.min(10, Math.max(3, Number(req.query.limit) || 5));
  const category = req.query.category as string | undefined;
  const items = await prisma.story.findMany({
    where: {
      published: true,
      ...(category && category !== "全部" ? { category } : {}),
    },
    select: storyListSelect,
    orderBy: [{ views: "desc" }, { rating: "desc" }, { id: "desc" }],
    take: limit,
  });
  return res.json({ items });
}

// POST /api/stories
export async function createStory(req: Request, res: Response) {
  if (!req.user) return res.status(401).json({ error: "请先登录" });
  const parsed = createStorySchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });

  const data = parsed.data;
  const author = await prisma.author.upsert({
    where: { userId: req.user.userId },
    update: { name: req.user.username, avatar: undefined },
    create: { userId: req.user.userId, name: req.user.username },
  });
  const baseSlug = data.title.toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]+/g, "-").replace(/^-|-$/g, "") || "story";
  let slug = baseSlug;
  let suffix = 2;
  while (await prisma.story.findUnique({ where: { slug }, select: { id: true } })) {
    slug = `${baseSlug}-${suffix++}`;
  }

  const story = await prisma.story.create({
    data: {
      ...data,
      wordCount: data.content.replace(/\s+/g, "").length,
      slug,
      authorId: author.id,
    },
    select: storyListSelect,
  });
  await prisma.author.update({ where: { id: author.id }, data: { works: { increment: 1 } } });
  return res.status(201).json({ story });
}

export async function updateStory(req: Request, res: Response) {
  const parsed = updateStorySchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
  const data = parsed.data;
  const exists = await prisma.story.findUnique({
    where: { slug: req.params.slug },
    select: { id: true, author: { select: { userId: true } } },
  });
  if (!exists) return res.status(404).json({ error: "故事不存在" });
  const isAdmin = req.user?.role === "admin";
  const isOwner = Boolean(req.user) && exists.author.userId === req.user?.userId;
  if (!isAdmin && !isOwner) return res.status(403).json({ error: "无权修改这个故事" });
  const { published, ...rest } = data;
  const updateData = isAdmin ? data : rest;
  const story = await prisma.story.update({
    where: { slug: req.params.slug },
    data: { ...updateData, ...(updateData.content ? { wordCount: updateData.content.replace(/\s+/g, "").length } : {}) },
    select: { ...storyListSelect, published: true },
  });
  req.log.info({ action: "story.update", adminUserId: req.user?.userId, storyId: story.id, published: story.published }, "admin audit");
  return res.json({ story });
}

export async function deleteStory(req: Request, res: Response) {
  const exists = await prisma.story.findUnique({ where: { slug: req.params.slug }, select: { id: true } });
  if (!exists) return res.status(404).json({ error: "故事不存在" });
  await prisma.story.delete({ where: { slug: req.params.slug } });
  req.log.info({ action: "story.delete", adminUserId: req.user?.userId, storyId: exists.id }, "admin audit");
  return res.json({ ok: true });
}

export async function listAnnouncements(_req: Request, res: Response) {
  const items = await prisma.announcement.findMany({ where: { published: true }, orderBy: { createdAt: "desc" }, take: 10 });
  return res.json({ items });
}

// GET /api/profile
export async function getMyProfile(req: Request, res: Response) {
  if (!req.user) return res.status(401).json({ error: "请先登录" });
  const author = await prisma.author.findUnique({
    where: { userId: req.user.userId },
    include: {
      stories: {
        where: { published: true },
        orderBy: { createdAt: "desc" },
        select: storyListSelect,
      },
    },
  });
  const stories = author?.stories ?? [];
  const [favorites, history, followers, following] = await Promise.all([
    prisma.favorite.findMany({
      where: { userId: req.user.userId },
      orderBy: { createdAt: "desc" },
      take: 30,
      select: { story: { select: storyListSelect } },
    }),
    prisma.viewHistory.findMany({
      where: { userId: req.user.userId },
      orderBy: { lastViewedAt: "desc" },
      take: 30,
      select: { lastViewedAt: true, story: { select: storyListSelect } },
    }),
    author ? prisma.follow.findMany({
      where: { authorId: author.id },
      orderBy: { createdAt: "desc" },
      take: 30,
      select: { user: { select: { id: true, username: true, avatar: true } } },
    }) : Promise.resolve([]),
    prisma.follow.findMany({
      where: { userId: req.user.userId },
      orderBy: { createdAt: "desc" },
      take: 30,
      select: { author: { select: { id: true, name: true, avatar: true, intro: true } } },
    }),
  ]);
  return res.json({
    author: author ? {
      id: author.id,
      name: author.name,
      avatar: author.avatar,
      genre: author.genre,
      intro: author.intro,
      rating: author.rating,
      works: author.works,
    } : null,
    stories,
    totalViews: stories.reduce((sum, story) => sum + story.views, 0),
    favorites: favorites.map((item) => item.story),
    history: history.map((item) => ({ ...item.story, lastViewedAt: item.lastViewedAt })),
    followers: followers.map((item) => item.user),
    following: following.map((item) => item.author),
  });
}

// GET /api/stories/:slug
export async function getStory(req: Request, res: Response) {
  const slug = req.params.slug;
  const story = await prisma.story.findUnique({
    where: { slug },
    include: {
      author: { include: { user: { select: { avatar: true } } } },
      comments: {
        orderBy: { id: "desc" },
        take: 50,
        include: { user: { select: { id: true, username: true, avatar: true } } },
      },
    },
  });
  if (!story || !story.published) return res.status(404).json({ error: "故事不存在" });
  story.author.avatar = story.author.avatar || story.author.user?.avatar || null;

  // 异步累加浏览量
  prisma.story
    .update({ where: { id: story.id }, data: { views: { increment: 1 } } })
    .catch(() => {});

  if (req.user) {
    prisma.viewHistory
      .upsert({
        where: { userId_storyId: { userId: req.user.userId, storyId: story.id } },
        create: { userId: req.user.userId, storyId: story.id },
        update: { lastViewedAt: new Date() },
      })
      .catch(() => {});
  }

  const isFavorited = req.user
    ? await prisma.favorite
        .findUnique({ where: { userId_storyId: { userId: req.user.userId, storyId: story.id } } })
        .then(Boolean)
    : false;
  const isFollowing = req.user
    ? await prisma.follow
        .findUnique({ where: { userId_authorId: { userId: req.user.userId, authorId: story.authorId } } })
        .then(Boolean)
    : false;

  const [prevStory, nextStory] = await Promise.all([
    prisma.story.findFirst({
      where: { published: true, id: { lt: story.id } },
      orderBy: { id: "desc" },
      select: { slug: true, title: true },
    }),
    prisma.story.findFirst({
      where: { published: true, id: { gt: story.id } },
      orderBy: { id: "asc" },
      select: { slug: true, title: true },
    }),
  ]);

  return res.json({ story, isFavorited, isFollowing, isOwn: req.user?.userId === story.author.userId, prevStory, nextStory });
}

// GET /api/categories
export async function listCategories(_req: Request, res: Response) {
  const rows = await prisma.story.groupBy({
    by: ["category"],
    _count: { category: true },
    where: { published: true },
  });
  const counts = new Map(rows.map((row) => [row.category, row._count.category]));
  const result = contentCategories.map((name) => ({ name, count: counts.get(name) || 0 }));
  return res.json({ categories: result });
}

// GET /api/authors
export async function listAuthors(_req: Request, res: Response) {
  const authors = await prisma.author.findMany({
    orderBy: { rating: "desc" },
    take: 20,
  });
  return res.json({ authors });
}

// GET /api/authors/:id
export async function getAuthorProfile(req: Request, res: Response) {
  const authorId = Number(req.params.id);
  if (!Number.isFinite(authorId) || authorId <= 0) return res.status(400).json({ error: "作者 ID 不正确" });

  const author = await prisma.author.findUnique({
    where: { id: authorId },
    include: {
      stories: {
        where: { published: true },
        orderBy: { createdAt: "desc" },
        select: storyListSelect,
      },
    },
  });

  if (!author) return res.status(404).json({ error: "作者不存在" });

  return res.json({
    author: {
      id: author.id,
      name: author.name,
      avatar: author.avatar,
      genre: author.genre,
      intro: author.intro,
      rating: author.rating,
      works: author.works,
    },
    stories: author.stories,
    totalViews: author.stories.reduce((sum, story) => sum + story.views, 0),
    followerCount: await prisma.follow.count({ where: { authorId: author.id } }),
    isFollowing: req.user ? Boolean(await prisma.follow.findUnique({ where: { userId_authorId: { userId: req.user.userId, authorId: author.id } } })) : false,
    isOwn: req.user?.userId === author.userId,
  });
}

const storyListSelect = {
  id: true,
  slug: true,
  title: true,
  summary: true,
  coverImage: true,
  category: true,
  tags: true,
  wordCount: true,
  views: true,
  rating: true,
  ratingCount: true,
  featured: true,
  createdAt: true,
  _count: { select: { favorites: true, comments: true } },
  author: { select: { id: true, name: true } },
} as const;
