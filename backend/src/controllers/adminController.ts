import { Request, Response } from "express";
import { z } from "zod";
import prisma from "../lib/prisma";

const announcementSchema = z.object({
  title: z.string().trim().min(2, "公告标题至少 2 个字符").max(80),
  content: z.string().trim().min(2, "公告内容不能为空").max(500),
  published: z.boolean().optional(),
  publishAt: z.preprocess((value) => value === "" ? null : value, z.coerce.date().nullable().optional()),
});

export async function adminAnnouncements(_req: Request, res: Response) {
  const items = await prisma.announcement.findMany({ orderBy: { createdAt: "desc" }, take: 50 });
  return res.json({ items });
}

export async function createAnnouncement(req: Request, res: Response) {
  const parsed = announcementSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
  const item = await prisma.announcement.create({ data: parsed.data });
  req.log.info({ action: "announcement.create", adminUserId: req.user?.userId, announcementId: item.id }, "admin audit");
  return res.status(201).json({ item });
}

export async function updateAnnouncement(req: Request, res: Response) {
  const parsed = announcementSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
  try {
    const item = await prisma.announcement.update({ where: { id: Number(req.params.id) }, data: parsed.data });
    req.log.info({ action: "announcement.update", adminUserId: req.user?.userId, announcementId: item.id }, "admin audit");
    return res.json({ item });
  } catch {
    return res.status(404).json({ error: "公告不存在" });
  }
}

export async function deleteAnnouncement(req: Request, res: Response) {
  try {
    await prisma.announcement.delete({ where: { id: Number(req.params.id) } });
    req.log.info({ action: "announcement.delete", adminUserId: req.user?.userId, announcementId: Number(req.params.id) }, "admin audit");
    return res.json({ ok: true });
  } catch {
    return res.status(404).json({ error: "公告不存在" });
  }
}