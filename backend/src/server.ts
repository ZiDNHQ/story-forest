import "dotenv/config";
import express from "express";
import cors from "cors";
import router from "./routes";

const app = express();

app.use(cors({
  origin: process.env.CLIENT_ORIGIN?.split(",") ?? "*",
  credentials: true,
}));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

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
