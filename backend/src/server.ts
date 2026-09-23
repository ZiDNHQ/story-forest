import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import pinoHttp from "pino-http";
import router from "./routes";

const app = express();
const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(pinoHttp());
app.use(helmet());
app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: Number(process.env.RATE_LIMIT_MAX) || 300,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV !== "production",
}));

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error("CORS origin denied"));
  },
  credentials: true,
}));
app.use(express.json({ limit: process.env.REQUEST_BODY_LIMIT || "12mb" }));
app.use(express.urlencoded({ extended: true, limit: process.env.REQUEST_BODY_LIMIT || "12mb" }));

// JWT is sent in an Authorization header, but reject cross-site state changes when a browser sends Origin.
app.use((req, res, next) => {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  const origin = req.get("origin");
  if (origin && !allowedOrigins.includes(origin)) return res.status(403).json({ error: "请求来源不被允许" });
  return next();
});

// 静态资源（可选：把图片/音频放后端 serve）
// app.use("/static", express.static(path.join(__dirname, "../public")));

app.get("/", (_req, res) => res.json({ name: "故事森林 API", version: "1.0.0" }));
app.use("/api", router);

// 404
app.use((_req, res) => res.status(404).json({ error: "接口不存在" }));

// 错误处理
app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "服务器内部错误" });
});

const port = Number(process.env.PORT) || 4000;
app.listen(port, () => {
  console.log(`🌲 故事森林 API 已启动: http://localhost:${port}`);
});
