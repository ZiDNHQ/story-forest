import axios from "axios";

// 通过 vite proxy 把 /api 转发到后端 http://localhost:4000
const api = axios.create({
  baseURL: "/api",
});

// 自动带上 JWT
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export interface Author {
  id: number;
  name: string;
  avatar?: string | null;
  genre?: string | null;
  intro?: string | null;
  rating: number;
  works: number;
}

export interface StoryListItem {
  id: number;
  slug: string;
  title: string;
  summary: string;
  coverImage: string;
  category: string;
  tags: string[];
  wordCount: number;
  views: number;
  rating: number;
  ratingCount: number;
  featured: boolean;
  published?: boolean;
  createdAt: string;
  _count: { favorites: number; comments: number };
  author: { id: number; name: string };
}

export interface Comment {
  id: number;
  content: string;
  createdAt: string;
  user: { id: number; username: string; avatar: string | null };
}

export interface StoryDetail extends StoryListItem {
  content: string;
  ratingCount: number;
  published: boolean;
  author: Author;
  comments: Comment[];
}

export interface User {
  id: number;
  username: string;
  email: string;
  avatar: string | null;
  bio: string | null;
  role: string;
}

export interface MyProfile {
  author: Author | null;
  stories: StoryListItem[];
  totalViews: number;
  favorites: StoryListItem[];
  history: (StoryListItem & { lastViewedAt: string })[];
  followers: { id: number; username: string; avatar: string | null }[];
  following: { id: number; name: string; avatar: string | null; intro: string | null }[];
}

export interface Announcement {
  id: number;
  title: string;
  content: string;
  published: boolean;
  publishAt: string | null;
  createdAt: string;
  updatedAt: string;
}

// === 故事 API ===
export const Stories = {
  list: (params: { page?: number; limit?: number; category?: string; q?: string; tag?: string; sort?: "updated" | "views" | "favorites" | "comments" } = {}) =>
    api
      .get<{ items: StoryListItem[]; page: number; limit: number; total: number; pages: number }>(
        "/stories",
        { params }
      )
      .then((r) => r.data),
  ranking: (limit = 5, category?: string) =>
    api.get<{ items: StoryListItem[] }>("/stories/ranking", { params: { limit, category } }).then((r) => r.data),
  adminList: () => api.get<{ items: StoryListItem[] }>("/admin/stories").then((r) => r.data),
  bulkStatus: (storyIds: number[], published: boolean) =>
    api.post<{ updated: number }>("/admin/stories/bulk-status", { storyIds, published }).then((r) => r.data),
  create: (body: {
    title: string;
    summary: string;
    category: string;
    tags: string[];
    coverImage: string;
    content: string;
  }) => api.post<{ story: StoryListItem }>("/stories", body).then((r) => r.data),
  update: (slug: string, body: Partial<{ title: string; summary: string; category: string; tags: string[]; coverImage: string; content: string; published: boolean }>) =>
    api.put<{ story: StoryListItem }>(`/stories/${slug}`, body).then((r) => r.data),
  remove: (slug: string) => api.delete<{ ok: boolean }>(`/stories/${slug}`).then((r) => r.data),
  get: (slug: string) =>
    api
      .get<{ story: StoryDetail; isFavorited: boolean; isFollowing: boolean; isOwn: boolean; prevStory: { slug: string; title: string } | null; nextStory: { slug: string; title: string } | null }>(`/stories/${slug}`)
      .then((r) => r.data),
  categories: () =>
    api.get<{ categories: { name: string; count: number }[] }>("/categories").then((r) => r.data),
  authors: () => api.get<{ authors: Author[] }>("/authors").then((r) => r.data),
  authorProfile: (id: number) =>
    api.get<{ author: Author | null; stories: StoryListItem[]; totalViews: number; followerCount: number; isFollowing: boolean; isOwn: boolean }>(`/authors/${id}`).then((r) => r.data),
  followAuthor: (id: number) => api.post<{ following: boolean }>(`/authors/${id}/follow`).then((r) => r.data),
  unfollowAuthor: (id: number) => api.delete<{ following: boolean }>(`/authors/${id}/follow`).then((r) => r.data),
  comments: (slug: string) =>
    api.get<{ items: Comment[] }>(`/stories/${slug}/comments`).then((r) => r.data),
  createComment: (slug: string, content: string) =>
    api.post<{ comment: Comment }>(`/stories/${slug}/comments`, { content }).then((r) => r.data),
  rate: (slug: string, score: number) =>
    api.post<{ rating: number; ratingCount: number; myScore: number }>(
      `/stories/${slug}/rate`,
      { score }
    ).then((r) => r.data),
  favorite: (slug: string) =>
    api.post<{ favorited: boolean }>(`/stories/${slug}/favorite`).then((r) => r.data),
  unfavorite: (slug: string) =>
    api.delete<{ favorited: boolean }>(`/stories/${slug}/favorite`).then((r) => r.data),
};

export const Profile = {
  mine: () => api.get<MyProfile>("/profile").then((r) => r.data),
};

export const Announcements = {
  list: () => api.get<{ items: Announcement[] }>("/announcements").then((r) => r.data),
  adminList: () => api.get<{ items: Announcement[] }>("/admin/announcements").then((r) => r.data),
  create: (body: { title: string; content: string; published?: boolean; publishAt?: string | null }) => api.post<{ item: Announcement }>("/admin/announcements", body).then((r) => r.data),
  update: (id: number, body: Partial<{ title: string; content: string; published: boolean; publishAt: string | null }>) => api.put<{ item: Announcement }>(`/admin/announcements/${id}`, body).then((r) => r.data),
  remove: (id: number) => api.delete<{ ok: boolean }>(`/admin/announcements/${id}`).then((r) => r.data),
};

// === 认证 API ===
export const Auth = {
  register: (body: { username: string; email: string; password: string }) =>
    api.post<{ token: string; user: User }>("/auth/register", body).then((r) => r.data),
  login: (body: { account: string; password: string }) =>
    api.post<{ token: string; user: User }>("/auth/login", body).then((r) => r.data),
  me: () => api.get<{ user: User }>("/auth/me").then((r) => r.data),
  updateProfile: (body: { username?: string; avatar?: string | null; bio?: string | null }) =>
    api.put<{ user: User }>("/auth/me", body).then((r) => r.data),
};

export const Assets = {
  upload: (dataUrl: string, type: "avatar" | "cover" | "video") =>
    api.post<{ url: string }>("/assets", { dataUrl, type }).then((r) => r.data),
};

// === 我的收藏 ===
export const Favorites = {
  list: () =>
    api.get<{ items: StoryListItem[] }>("/favorites").then((r) => r.data),
};

export default api;
