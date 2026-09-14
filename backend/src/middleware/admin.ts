import { Request, Response, NextFunction } from "express";

export function adminRequired(req: Request, res: Response, next: NextFunction) {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ error: "只有管理员可以执行此操作" });
  }
  next();
}