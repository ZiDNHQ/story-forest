import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { randomUUID } from "node:crypto";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";

const execFileAsync = promisify(execFile);

const provider = process.env.STORAGE_PROVIDER || "local";
const bucket = process.env.STORAGE_BUCKET;
const region = process.env.STORAGE_REGION || "auto";
const endpoint = process.env.STORAGE_ENDPOINT;
const publicBaseUrl = process.env.STORAGE_PUBLIC_BASE_URL;
const cdnPurgeUrl = process.env.CDN_PURGE_URL;
const cdnPurgeToken = process.env.CDN_PURGE_TOKEN;

const client = provider === "s3" && bucket
  ? new S3Client({ region, endpoint: endpoint || undefined, forcePathStyle: Boolean(endpoint) })
  : null;

export function isObjectStorageEnabled() {
  return Boolean(client && bucket);
}

export async function storeDataUrl(dataUrl: string, folder: "avatars" | "covers" | "videos") {
  const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (!match || !client || !bucket) return null;
  const [, contentType, encoded] = match;
  const allowedTypes: Record<typeof folder, string[]> = {
    avatars: ["image/jpeg", "image/png", "image/webp"],
    covers: ["image/jpeg", "image/png", "image/webp"],
    videos: ["video/mp4", "video/webm", "video/quicktime"],
  };
  if (!allowedTypes[folder].includes(contentType.toLowerCase())) throw new Error("不支持的资源类型");
  const body = Buffer.from(encoded, "base64");
  const maxBytes = 15 * 1024 * 1024;
  if (body.length > maxBytes) throw new Error("资源不能超过 15MB");
  if (!hasExpectedSignature(body, contentType.toLowerCase())) throw new Error("资源内容与类型不匹配");
  await scanForMalware(body);
  const extension = contentType.split("/")[1]?.replace(/[^a-z0-9]/gi, "") || "bin";
  const key = `${folder}/${new Date().toISOString().slice(0, 10)}/${randomUUID()}.${extension}`;
  await client.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: body, ContentType: contentType }));
  await purgeCdn(key);
  return publicBaseUrl ? `${publicBaseUrl.replace(/\/$/, "")}/${key}` : `${endpoint || `https://${bucket}.s3.${region}.amazonaws.com`}/${key}`;
}

function hasExpectedSignature(body: Buffer, contentType: string) {
  if (contentType === "image/png") return body.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  if (contentType === "image/jpeg") return body.subarray(0, 3).equals(Buffer.from([255, 216, 255]));
  if (contentType === "image/webp") return body.toString("ascii", 0, 4) === "RIFF" && body.toString("ascii", 8, 12) === "WEBP";
  if (contentType === "video/mp4" || contentType === "video/quicktime") return body.toString("ascii", 4, 8) === "ftyp";
  if (contentType === "video/webm") return body.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]));
  return false;
}

async function scanForMalware(body: Buffer) {
  const scanner = process.env.CLAMSCAN_BIN;
  if (!scanner) return;
  const file = path.join(os.tmpdir(), `story-forest-${randomUUID()}`);
  try {
    await fs.writeFile(file, body);
    await execFileAsync(scanner, ["--no-summary", file], { timeout: 60_000 });
  } catch (error) {
    const exitCode = (error as { code?: number }).code;
    if (exitCode === 1) throw new Error("资源病毒扫描未通过");
    throw new Error("病毒扫描服务不可用");
  } finally {
    await fs.rm(file, { force: true });
  }
}

async function purgeCdn(key: string) {
  if (!cdnPurgeUrl) return;
  const response = await fetch(cdnPurgeUrl, {
    method: "POST",
    headers: { "content-type": "application/json", ...(cdnPurgeToken ? { authorization: `Bearer ${cdnPurgeToken}` } : {}) },
    body: JSON.stringify({ paths: [`/${key}`] }),
  });
  if (!response.ok) throw new Error(`CDN 缓存失效失败: ${response.status}`);
}

export async function removeObject(key: string) {
  if (!client || !bucket) return;
  await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
}
