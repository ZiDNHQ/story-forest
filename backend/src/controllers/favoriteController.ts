import { Request, Response } from "express";
import prisma from "../lib/prisma";
import { authRequired } from "../middleware/auth";

// GET /api/favorites  我的收藏列表
export const listFavorites = [authRequired, async (req: Request, res: Response) => {
  const items = await prisma.favorite.findMany({
    where: { userId: req.user!.userId },
    orderBy: { id: "desc" },
    include: {
      story: {
        select: {
          id: true, slug: true, title: true, summary: true, coverImage: true,
          category: true, views: true, rating: true,
          author: { select: { name: true } },
        },
      },
    },
  });
  return res.json({ items: items.map((f) => f.story) });
}];

// POST /api/stories/:slug/favorite  收藏
export const addFavorite = [authRequired, async (req: Request, res: Response) => {
  const story = await prisma.story.findUnique({ where: { slug: req.params.slug } });
  if (!story) return res.status(404).json({ error: "故事不存在" });

  const fav = await prisma.favorite.upsert({
    where: { userId_storyId: { userId: req.user!.userId, storyId: story.id } },
    create: { userId: req.user!.userId, storyId: story.id },
    update: {},
  });
  return res.json({ favorited: true, id: fav.id });
}];

// DELETE /api/stories/:slug/favorite  取消收藏
export const removeFavorite = [authRequired, async (req: Request, res: Response) => {
  const story = await prisma.story.findUnique({ where: { slug: req.params.slug } });
  if (!story) return res.status(404).json({ error: "故事不存在" });

  await prisma.favorite.deleteMany({
    where: { userId: req.user!.userId, storyId: story.id },
  });
  return res.json({ favorited: false });
}];
