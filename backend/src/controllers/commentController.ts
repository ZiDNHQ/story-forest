import { Request, Response } from "express";
import { z } from "zod";
import prisma from "../lib/prisma";
import { authRequired } from "../middleware/auth";

const commentSchema = z.object({
  content: z.string().min(1, "评论内容不能为空").max(500, "评论最多 500 字"),
});

// GET /api/stories/:slug/comments
export async function listComments(req: Request, res: Response) {
  const story = await prisma.story.findUnique({ where: { slug: req.params.slug } });
  if (!story) return res.status(404).json({ error: "故事不存在" });

  const items = await prisma.comment.findMany({
    where: { storyId: story.id },
    orderBy: { id: "desc" },
    take: 100,
    include: { user: { select: { id: true, username: true, avatar: true } } },
  });
  return res.json({ items });
}

// POST /api/stories/:slug/comments
export const createComment = [authRequired, async (req: Request, res: Response) => {
  const parsed = commentSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });

  const story = await prisma.story.findUnique({ where: { slug: req.params.slug } });
  if (!story) return res.status(404).json({ error: "故事不存在" });

  const comment = await prisma.comment.create({
    data: { content: parsed.data.content, userId: req.user!.userId, storyId: story.id },
    include: { user: { select: { id: true, username: true, avatar: true } } },
  });
  return res.status(201).json({ comment });
}];

// POST /api/stories/:slug/rate  评分 1~5
export const rateStory = [authRequired, async (req: Request, res: Response) => {
  const score = Number(req.body.score);
  if (!Number.isInteger(score) || score < 1 || score > 5) {
    return res.status(400).json({ error: "评分必须在 1~5 之间" });
  }
  const story = await prisma.story.findUnique({ where: { slug: req.params.slug } });
  if (!story) return res.status(404).json({ error: "故事不存在" });

  // upsert 评分
  await prisma.rating.upsert({
    where: { userId_storyId: { userId: req.user!.userId, storyId: story.id } },
    create: { userId: req.user!.userId, storyId: story.id, score },
    update: { score },
  });

  // 重新计算平均分
  const agg = await prisma.rating.aggregate({
    _avg: { score: true },
    _count: { score: true },
    where: { storyId: story.id },
  });
  const updated = await prisma.story.update({
    where: { id: story.id },
    data: {
      rating: Math.round((agg._avg.score ?? 0) * 10) / 10,
      ratingCount: agg._count.score,
    },
  });
  return res.json({ rating: updated.rating, ratingCount: updated.ratingCount, myScore: score });
}];
