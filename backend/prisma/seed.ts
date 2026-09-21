/* eslint-disable no-console */
import { PrismaClient } from "@prisma/client";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const prisma = new PrismaClient();

const __dirname = dirname(fileURLToPath(import.meta.url));

// 预抽好的故事正文（由 extract-content.cjs 生成，不再依赖原静态目录）
const STORY_CONTENT: Record<string, string> = JSON.parse(
  readFileSync(join(__dirname, "story-content.json"), "utf-8")
);

// 故事元数据（标题、作者、分类、标签、封面、评分、浏览量）
// 浏览量/评分取自原始 HTML
type StorySeed = {
  slug: string;
  title: string;
  author: string;
  authorAvatar: string;
  authorGenre: string;
  authorIntro: string;
  category: string;
  tags: string[];
  coverImage: string;
  summary: string;
  views: number;
  rating: number;
  featured: boolean;
  htmlFile: string; // 原始 HTML 文件名
};

const STORIES: StorySeed[] = [
  {
    slug: "story-1", title: "机械之心", author: "未来探索者",
    authorAvatar: "/images/28.jpg", authorGenre: "科幻", authorIntro: "擅长描绘人类与机械共生的未来图景",
    category: "科幻", tags: ["机器人", "未来", "情感"], coverImage: "/images/1.jpg",
    summary: "2145 年，人类与机械共生的时代。一个名为艾文的机器人意外拥有了人类情感，他的存在可能改变整个世界。",
    views: 3200, rating: 4.9, featured: true, htmlFile: "story-1.html",
  },
  {
    slug: "story-2", title: "星际迷航：无尽边疆", author: "银河旅行者",
    authorAvatar: "/images/13.jpg", authorGenre: "科幻", authorIntro: "擅长创作星际冒险故事，充满想象力",
    category: "科幻", tags: ["太空", "冒险", "星际"], coverImage: "/images/2.jpg",
    summary: "在浩瀚星海中，一群探险者踏上了前往未知星系的旅程，寻找人类文明的新边疆。",
    views: 3200, rating: 4.8, featured: true, htmlFile: "story-2.html",
  },
  {
    slug: "story-3", title: "神秘案件：暗夜追踪", author: "黑猫警长",
    authorAvatar: "/images/14.jpg", authorGenre: "悬疑", authorIntro: "擅长将悬疑案件与人物心理细腻结合",
    category: "悬疑", tags: ["侦探", "案件", "推理"], coverImage: "/images/3.jpg",
    summary: "深夜的城市暗影中，一桩离奇案件将侦探卷入层层迷雾，真相隐藏在每一个细节里。",
    views: 3200, rating: 4.7, featured: true, htmlFile: "story-3.html",
  },
  {
    slug: "story-4", title: "穿越时空的爱恋", author: "樱花树下",
    authorAvatar: "/images/15.jpg", authorGenre: "言情", authorIntro: "擅长描写跨越时空的浪漫相遇",
    category: "言情", tags: ["穿越", "爱情", "时空"], coverImage: "/images/4.jpg",
    summary: "一次意外让两个不同时代的灵魂相遇，他们用爱情抵抗时间的洪流。",
    views: 3200, rating: 4.9, featured: true, htmlFile: "story-4.html",
  },
  {
    slug: "story-5", title: "历史谜团：失落的文明", author: "历史侦探",
    authorAvatar: "/images/16.jpg", authorGenre: "历史", authorIntro: "对历史细节有深入研究，擅长将真实历史与悬疑故事融合",
    category: "历史", tags: ["考古", "文明", "探险"], coverImage: "/images/5.jpg",
    summary: "一段被时间掩埋的文明遗迹被发掘，背后藏着影响后世的历史谜团。",
    views: 3800, rating: 4.6, featured: false, htmlFile: "story-5.html",
  },
  {
    slug: "story-6", title: "第七个受害者", author: "黑猫警长",
    authorAvatar: "/images/14.jpg", authorGenre: "悬疑", authorIntro: "擅长将悬疑案件与人物心理细腻结合",
    category: "悬疑", tags: ["犯罪", "推理", "悬疑"], coverImage: "/images/6.jpg",
    summary: "连环案件中的第七位受害者揭开了骇人真相，凶手比想象中更近。",
    views: 3800, rating: 4.7, featured: false, htmlFile: "story-6.html",
  },
  {
    slug: "story-7", title: "贞观秘事", author: "历史学者",
    authorAvatar: "/images/17.jpg", authorGenre: "历史", authorIntro: "专注唐宋史研究，文笔沉稳",
    category: "历史", tags: ["唐朝", "宫廷", "权谋"], coverImage: "/images/7.jpg",
    summary: "盛唐贞观年间，一桩宫廷秘事牵动着帝国的命运走向。",
    views: 3800, rating: 4.6, featured: false, htmlFile: "story-7.html",
  },
  {
    slug: "story-8", title: "深海探秘", author: "海底漫步者",
    authorAvatar: "/images/18.jpg", authorGenre: "冒险", authorIntro: "热爱海洋探险的纪实作者",
    category: "冒险", tags: ["海洋", "探险", "未知"], coverImage: "/images/8.jpg",
    summary: "深海之下，一支科考队发现了改变人类认知的奇异世界。",
    views: 3800, rating: 4.5, featured: false, htmlFile: "story-8.html",
  },
  {
    slug: "story-9", title: "心灵密码", author: "心理学大师",
    authorAvatar: "/images/19.jpg", authorGenre: "悬疑", authorIntro: "用心理学视角解构人性与谜团",
    category: "悬疑", tags: ["心理", "密码", "人性"], coverImage: "/images/9.jpg",
    summary: "一串神秘的符号背后，隐藏着深不可测的心灵秘密。",
    views: 3800, rating: 4.3, featured: false, htmlFile: "story-9.html",
  },
  {
    slug: "story-10", title: "未来城市", author: "科技预言家",
    authorAvatar: "/images/20.jpg", authorGenre: "科幻", authorIntro: "用文字预言科技与城市的未来形态",
    category: "科幻", tags: ["赛博朋克", "城市", "未来"], coverImage: "/images/10.jpg",
    summary: "一座由算法统治的超级都市里，一个普通市民开始质疑秩序的边界。",
    views: 3800, rating: 4.4, featured: false, htmlFile: "story-10.html",
  },
  {
    slug: "story-11", title: "爱在春天", author: "浪漫诗人",
    authorAvatar: "/images/21.jpg", authorGenre: "言情", authorIntro: "用诗意的笔触书写青春与爱情",
    category: "言情", tags: ["青春", "爱情", "春天"], coverImage: "/images/11.jpg",
    summary: "春天的校园里，两个年轻人在花季相遇，开启了一段纯粹的爱情。",
    views: 3800, rating: 4.8, featured: false, htmlFile: "story-11.html",
  },
];

const EXTRA_DEMO_STORIES: StorySeed[] = [
  ...[
    ["前端开发", "从零搭建个人作品集", "像搭积木一样理解 React 组件", "让页面动起来：CSS 交互动画入门"],
    ["后端开发", "一次接口超时排查记录", "用 Node.js 写一个可靠的任务队列", "数据库索引带来的性能变化"],
    ["实用软件", "我的桌面效率工具箱", "用自动化脚本整理重复工作", "文件管理和备份的简单方法"],
    ["开源项目", "第一次参与开源项目", "给自己的小工具写一份文档", "从 issue 到 pull request"],
    ["生活日常", "周末的慢生活清单", "给房间留一块安静的角落", "下班后的三十分钟"],
    ["旅行见闻", "沿着海岸线慢慢走", "一场说走就走的山城旅行", "在小镇住了三天"],
    ["美食记录", "一锅热汤的冬日记忆", "街角面馆的烟火气", "第一次做面包的晚上"],
    ["学习笔记", "把复杂概念讲给自己听", "我的一周阅读整理法", "如何建立长期学习习惯"],
    ["职业经验", "第一次独立负责项目", "远程协作中的沟通方法", "工作三年后我重新认识了成长"],
    ["随心随笔", "雨停之后的窗边", "写给未来自己的信", "一些关于时间的想法"],
  ].flatMap(([category, first, second, third], categoryIndex) => [first, second, third].map((title, itemIndex) => ({
    slug: `demo-${categoryIndex + 1}-${itemIndex + 1}`,
    title,
    author: `${category}分享者${itemIndex + 1}`,
    authorAvatar: `/images/${12 + categoryIndex}.jpg`,
    authorGenre: category,
    authorIntro: `持续记录${category}相关经验与故事`,
    category,
    tags: [category, "演示内容", itemIndex === 0 ? "入门" : itemIndex === 1 ? "经验" : "记录"],
    coverImage: `/images/${12 + categoryIndex}.jpg`,
    summary: `这是${category}专区的演示内容，分享一段关于${title}的真实记录与实用经验。`,
    views: 900 - categoryIndex * 23 - itemIndex * 41,
    rating: Number((4.2 + ((categoryIndex + itemIndex) % 6) * 0.1).toFixed(1)),
    featured: false,
    htmlFile: "demo.html",
  }))),
];

STORIES.push(...EXTRA_DEMO_STORIES);

// 从预抽好的 JSON 读取正文
function loadContent(slug: string, fallback: string): { content: string; wordCount: number } {
  const content = STORY_CONTENT[slug] || fallback;
  return { content, wordCount: content.replace(/\s+/g, "").length };
}

async function main() {
  console.log("🌱 开始 seed...");

  // 清空（开发期方便重置）
  await prisma.comment.deleteMany();
  await prisma.rating.deleteMany();
  await prisma.favorite.deleteMany();
  await prisma.story.deleteMany();
  await prisma.author.deleteMany();
  await prisma.user.deleteMany();

  // 作者去重
  const authorMap = new Map<string, StorySeed>();
  for (const s of STORIES) {
    if (!authorMap.has(s.author)) authorMap.set(s.author, s);
  }

  const authorIdMap = new Map<string, number>();
  for (const [, s] of authorMap) {
    const a = await prisma.author.create({
      data: {
        name: s.author,
        avatar: s.authorAvatar,
        genre: s.authorGenre,
        intro: s.authorIntro,
        rating: s.rating,
        works: STORIES.filter((x) => x.author === s.author).length,
      },
    });
    authorIdMap.set(s.author, a.id);
    console.log(`  作者: ${a.name} (id=${a.id})`);
  }

  for (const s of STORIES) {
    const { content, wordCount } = loadContent(s.slug, s.summary);
    const story = await prisma.story.create({
      data: {
        slug: s.slug,
        title: s.title,
        summary: s.summary,
        coverImage: s.coverImage,
        category: s.category,
        tags: s.tags,
        wordCount,
        content,
        views: s.views,
        rating: s.rating,
        ratingCount: Math.floor(s.views / 800),
        featured: s.featured,
        authorId: authorIdMap.get(s.author)!,
      },
    });
    console.log(`  故事: ${story.title} (${story.slug}, ${wordCount}字)`);
  }

  // 创建一个演示管理员账号
  const bcrypt = await import("bcryptjs");
  const hashed = await bcrypt.default.hash("admin123", 10);
  const admin = await prisma.user.create({
    data: {
      username: "admin",
      email: "admin@storyforest.local",
      password: hashed,
      avatar: "/images/主.jpg",
      role: "admin",
    },
  });
  console.log(`  演示账号: admin / admin123 (id=${admin.id})`);

  console.log(`✅ seed 完成，共 ${STORIES.length} 个故事`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
