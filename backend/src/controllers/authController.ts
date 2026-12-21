import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import prisma from "../lib/prisma";

const registerSchema = z.object({
  username: z.string().min(2, "用户名至少 2 个字符").max(20),
  email: z.string().email("邮箱格式不正确"),
  password: z.string().min(6, "密码至少 6 位"),
});

const loginSchema = z.object({
  account: z.string().min(1, "请输入邮箱或用户名"),
  password: z.string().min(1, "请输入密码"),
});

const updateProfileSchema = z.object({
  username: z.string().trim().min(2, "用户名至少 2 个字符").max(20, "用户名最多 20 个字符").optional(),
  avatar: z.string().trim().max(200000).nullable().optional(),
  bio: z.string().trim().max(200).nullable().optional(),
});

function signToken(userId: number, username: string, role: string) {
  return jwt.sign({ userId, username, role }, process.env.JWT_SECRET || "dev-secret", {
    expiresIn: (process.env.JWT_EXPIRES_IN || "7d") as jwt.SignOptions["expiresIn"],
  });
}

function publicUser(u: { id: number; username: string; email: string; avatar: string | null; bio: string | null; role: string }) {
  return { id: u.id, username: u.username, email: u.email, avatar: u.avatar, bio: u.bio, role: u.role };
}

// POST /api/auth/register
export async function register(req: Request, res: Response) {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0].message });
  }
  const { username, email, password } = parsed.data;
  const exist = await prisma.user.findFirst({
    where: { OR: [{ username }, { email }] },
    select: { id: true },
  });
  if (exist) return res.status(409).json({ error: "用户名或邮箱已被使用" });

  const hashed = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { username, email, password: hashed, avatar: `/images/${(userSeq() % 49) + 1}.jpg` },
  });
  const token = signToken(user.id, user.username, user.role);
  return res.status(201).json({ token, user: publicUser(user) });
}

// POST /api/auth/login
export async function login(req: Request, res: Response) {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0].message });
  }
  const { account, password } = parsed.data;
  const user = await prisma.user.findFirst({
    where: { OR: [{ email: account }, { username: account }] },
  });
  if (!user) {
    req.log.warn({ action: "auth.login.failure", account, ip: req.ip, reason: "unknown_account" }, "authentication audit");
    return res.status(401).json({ error: "账号或密码错误" });
  }

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) {
    req.log.warn({ action: "auth.login.failure", userId: user.id, account, ip: req.ip, reason: "invalid_password" }, "authentication audit");
    return res.status(401).json({ error: "账号或密码错误" });
  }

  req.log.info({ action: "auth.login.success", userId: user.id, ip: req.ip }, "authentication audit");
  const token = signToken(user.id, user.username, user.role);
  return res.json({ token, user: publicUser(user) });
}

// GET /api/auth/me
export async function me(req: Request, res: Response) {
  if (!req.user) return res.status(401).json({ error: "未登录" });
  const user = await prisma.user.findUnique({
    where: { id: req.user.userId },
    select: { id: true, username: true, email: true, avatar: true, bio: true, role: true },
  });
  if (!user) return res.status(404).json({ error: "用户不存在" });
  return res.json({ user });
}

// PUT /api/auth/me
export async function updateProfile(req: Request, res: Response) {
  if (!req.user) return res.status(401).json({ error: "未登录" });
  const parsed = updateProfileSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });

  const { username, avatar, bio } = parsed.data;
  if (username !== undefined) {
    const takenUser = await prisma.user.findFirst({
      where: { username, NOT: { id: req.user.userId } },
      select: { id: true },
    });
    if (takenUser) return res.status(409).json({ error: "昵称已被使用" });
    const author = await prisma.author.findUnique({ where: { userId: req.user.userId }, select: { id: true } });
    if (author) {
      const takenAuthor = await prisma.author.findFirst({
        where: { name: username, NOT: { id: author.id } },
        select: { id: true },
      });
      if (takenAuthor) return res.status(409).json({ error: "昵称已被使用" });
    }
  }
  const user = await prisma.user.update({
    where: { id: req.user.userId },
    data: {
      ...(username !== undefined ? { username } : {}),
      ...(avatar !== undefined ? { avatar: avatar || null } : {}),
      ...(bio !== undefined ? { bio: bio || null } : {}),
    },
    select: { id: true, username: true, email: true, avatar: true, bio: true, role: true },
  });
  if (username !== undefined) {
    await prisma.author.updateMany({
      where: { userId: req.user.userId },
      data: { name: username },
    });
  }
  if (avatar !== undefined) {
    await prisma.author.updateMany({
      where: { userId: req.user.userId },
      data: { avatar: avatar || null },
    });
  }
  if (bio !== undefined) {
    await prisma.author.updateMany({
      where: { userId: req.user.userId },
      data: { intro: bio || null },
    });
  }

  return res.json({ user });
}

// 简单的递增序列，给新用户随机头像
function userSeq() {
  return Math.floor(Math.random() * 1000);
}
