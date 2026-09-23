# 生产部署基线

- 将 `deploy/nginx/story-forest.conf` 接入托管 WAF 或边缘代理，并替换证书、域名、后端地址及 IP/地区策略。
- 将 `deploy/storage/lifecycle.json` 应用到 S3 兼容 bucket；生产 bucket 应启用版本控制、服务端加密和私有访问，CDN 使用受控 origin。
- 当前 `/api/assets` 使用 base64 JSON，单个资源上限为 15MB；大视频应在后续改为短时效预签名 URL 直传对象存储，避免提高 API 和边缘请求体上限。
- `STORAGE_PUBLIC_BASE_URL` 和 `VITE_HERO_VIDEO_URL` 应填写 CDN URL。资源上传成功后通过 `CDN_PURGE_URL` 触发对应 CDN 的失效 API。
- 安装 ClamAV 并设置 `CLAMSCAN_BIN`；未配置扫描器时适合开发环境，生产环境应由部署检查阻止启动。
- 使用任务计划或 CI 定时执行 `npm run db:backup --prefix backend`，设置 `BACKUP_REMOTE_URI` 复制到异地 bucket；定期在 `ISOLATED_DATABASE_URL` 上执行 `npm run db:restore:drill --prefix backend`。
- 将 stdout JSON 日志发送到集中日志平台，按 `action=auth.login.failure`、`action=story.delete`、`action=story.update`、`action=asset.upload.failure` 建立告警和检索视图。
