import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { randomUUID } from "node:crypto";

const provider = process.env.STORAGE_PROVIDER || "local";
const bucket = process.env.STORAGE_BUCKET;
const region = process.env.STORAGE_REGION || "auto";
const endpoint = process.env.STORAGE_ENDPOINT;
const publicBaseUrl = process.env.STORAGE_PUBLIC_BASE_URL;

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
  const body = Buffer.from(encoded, "base64");
  if (body.length > 15 * 1024 * 1024) throw new Error("资源不能超过 15MB");
  const extension = contentType.split("/")[1]?.replace(/[^a-z0-9]/gi, "") || "bin";
  const key = `${folder}/${new Date().toISOString().slice(0, 10)}/${randomUUID()}.${extension}`;
  await client.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: body, ContentType: contentType }));
  return publicBaseUrl ? `${publicBaseUrl.replace(/\/$/, "")}/${key}` : `${endpoint || `https://${bucket}.s3.${region}.amazonaws.com`}/${key}`;
}
