import { Request, Response } from "express";
import prisma from "../lib/prisma";
import { authRequired } from "../middleware/auth";

// POST /api/authors/:id/follow 关注作者
export const addFollow = [authRequired, async (req: Request, res: Response) => {
  const authorId = Number(req.params.id);
  if (!Number.isFinite(authorId) || authorId <= 0) return res.status(400).json({ error: "作者 ID 不正确" });

  const author = await prisma.author.findUnique({ where: { id: authorId }, select: { id: true, userId: true } });
  if (!author) return res.status(404).json({ error: "作者不存在" });
  if (author.userId === req.user!.userId) return res.status(400).json({ error: "不能关注自己" });

  await prisma.follow.upsert({
    where: { userId_authorId: { userId: req.user!.userId, authorId } },
    create: { userId: req.user!.userId, authorId },
    update: {},
  });
  return res.json({ following: true });
}];

// DELETE /api/authors/:id/follow 取消关注
export const removeFollow = [authRequired, async (req: Request, res: Response) => {
  const authorId = Number(req.params.id);
  if (!Number.isFinite(authorId) || authorId <= 0) return res.status(400).json({ error: "作者 ID 不正确" });

  await prisma.follow.deleteMany({ where: { userId: req.user!.userId, authorId } });
  return res.json({ following: false });
}];