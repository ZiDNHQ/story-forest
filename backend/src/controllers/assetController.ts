import { Request, Response } from "express";
import { z } from "zod";
import { isObjectStorageEnabled, storeDataUrl } from "../lib/storage";

const assetSchema = z.object({
  dataUrl: z.string().min(20).max(25_000_000),
  type: z.enum(["avatar", "cover", "video"]),
});

export async function uploadAsset(req: Request, res: Response) {
  if (!isObjectStorageEnabled()) {
    return res.status(503).json({ error: "对象存储未配置，请设置 STORAGE_PROVIDER=s3" });
  }
  const parsed = assetSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "资源格式不正确" });
  const folder = parsed.data.type === "avatar" ? "avatars" : parsed.data.type === "cover" ? "covers" : "videos";
  try {
    const url = await storeDataUrl(parsed.data.dataUrl, folder);
    if (!url) return res.status(503).json({ error: "对象存储不可用" });
    req.log.info({ action: "asset.upload", userId: req.user?.userId, type: parsed.data.type }, "asset audit");
    return res.status(201).json({ url });
  } catch (error) {
    req.log.error({ action: "asset.upload.failure", userId: req.user?.userId, type: parsed.data.type, error }, "asset audit");
    return res.status(500).json({ error: "资源上传失败" });
  }
}
