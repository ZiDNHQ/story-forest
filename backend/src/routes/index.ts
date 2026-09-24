import { Router } from "express";
import {
  listStories, adminListStories, bulkUpdateStoryStatus, rankingStories, createStory, updateStory, deleteStory, getMyProfile, getStory, listCategories, listAuthors, getAuthorProfile, listAnnouncements,
} from "../controllers/storyController";
import { adminAnnouncements, createAnnouncement, updateAnnouncement, deleteAnnouncement } from "../controllers/adminController";
import { register, login, me, updateProfile } from "../controllers/authController";
import {
  listFavorites, addFavorite, removeFavorite,
} from "../controllers/favoriteController";
import {
  listComments, createComment, rateStory,
} from "../controllers/commentController";
import { authRequired, authOptional } from "../middleware/auth";
import { adminRequired } from "../middleware/admin";
import { uploadAsset } from "../controllers/assetController";
import { loginRateLimit } from "../middleware/rateLimit";
import { addFollow, removeFollow } from "../controllers/followController";

const router = Router();

// 健康检查
router.get("/health", (_req, res) => res.json({ ok: true, time: new Date().toISOString() }));

// 故事
router.get("/stories", listStories);
router.get("/stories/ranking", rankingStories);
router.get("/admin/stories", authRequired, adminRequired, adminListStories);
router.post("/admin/stories/bulk-status", authRequired, adminRequired, bulkUpdateStoryStatus);
router.post("/stories", authRequired, createStory);
router.put("/stories/:slug", authRequired, adminRequired, updateStory);
router.delete("/stories/:slug", authRequired, adminRequired, deleteStory);
router.get("/profile", authRequired, getMyProfile);
router.get("/stories/:slug", authOptional, getStory);
router.get("/categories", listCategories);
router.get("/authors", listAuthors);
router.get("/authors/:id", authOptional, getAuthorProfile);
router.post("/authors/:id/follow", addFollow);
router.delete("/authors/:id/follow", removeFollow);
router.get("/announcements", listAnnouncements);

// 故事互动：评论、评分、收藏
router.get("/stories/:slug/comments", listComments);
router.post("/stories/:slug/comments", createComment);
router.post("/stories/:slug/rate", rateStory);
router.post("/stories/:slug/favorite", addFavorite);
router.delete("/stories/:slug/favorite", removeFavorite);

// 认证
router.post("/auth/register", register);
router.post("/auth/login", loginRateLimit, login);
router.get("/auth/me", authRequired, me);
router.put("/auth/me", authRequired, updateProfile);
router.post("/assets", authRequired, uploadAsset);

// 我的收藏
router.get("/favorites", listFavorites);

// 管理员工作台
router.get("/admin/announcements", authRequired, adminRequired, adminAnnouncements);
router.post("/admin/announcements", authRequired, adminRequired, createAnnouncement);
router.put("/admin/announcements/:id", authRequired, adminRequired, updateAnnouncement);
router.delete("/admin/announcements/:id", authRequired, adminRequired, deleteAnnouncement);

export default router;
