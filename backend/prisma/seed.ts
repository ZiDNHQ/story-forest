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
function buildCodeDemoContent(story: StorySeed): string {
  if (story.category === "前端开发") {
    return `${story.title}\n\n这是一个面向入门开发者的前端实践演示。目标是把页面拆成清晰、可复用的组件，并让桌面端和移动端都保持稳定的布局。\n\n## 一、先拆分页面结构\n\n可以先把页面分成导航栏、内容区和卡片列表三个区域。每个区域只负责自己的展示和交互，后续修改颜色或数据来源时不会牵一发动全身。\n\n## 二、用数据驱动组件\n\n\`\`\`tsx\n+type Project = { title: string; description: string; url: string };\n+\n+const projects: Project[] = [\n+  { title: "作品集首页", description: "展示个人项目", url: "/projects/portfolio" },\n+  { title: "阅读清单", description: "记录正在阅读的内容", url: "/projects/reading" },\n+];\n+\n+export function ProjectList() {\n+  return (\n+    <div className="grid gap-4 md:grid-cols-2">\n+      {projects.map((project) => (\n+        <a key={project.url} href={project.url} className="project-card">\n+          <h3>{project.title}</h3>\n+          <p>{project.description}</p>\n+        </a>\n+      ))}\n+    </div>\n+  );\n+}\n+\`\`\`\n\n## 三、处理响应式细节\n\n卡片网格使用移动端单列、桌面端双列的断点策略，图片固定宽高比，文字过长时使用截断，避免内容变化导致页面跳动。交互状态要同时覆盖加载、空数据和请求失败三种情况。\n\n## 实践总结\n\n先确定组件边界，再补充视觉细节；先让数据流可测试，再添加动画。这样即使后续替换接口或增加筛选条件，也能保持页面结构稳定。`;
  }
  if (story.category === "后端开发") {
    return `${story.title}\n\n这篇演示记录一个后端功能从需求到上线的完整思路，重点关注接口边界、错误处理和可观测性。\n\n## 一、明确接口契约\n\n先约定请求参数、成功响应和错误响应。接口不应该把数据库异常直接暴露给客户端，而是转换成稳定、可理解的业务错误。\n\n\`\`\`ts\n+router.get("/tasks/:id", authRequired, async (req, res) => {\n+  const task = await taskService.findById(Number(req.params.id));\n+  if (!task) return res.status(404).json({ error: "任务不存在" });\n+  return res.json({ task });\n+});\n+\`\`\`\n\n## 二、避免慢查询拖垮请求\n\n先用日志记录请求耗时，再查看数据库执行计划。经常用于过滤和排序的字段应建立索引，但索引不是越多越好，因为写入也会产生维护成本。\n\n## 三、让失败可以恢复\n\n外部服务调用需要设置超时和有限重试，任务型操作应使用幂等键，避免客户端重复提交造成重复数据。生产环境还应记录 request id，方便从日志定位完整链路。\n\n## 实践总结\n\n可靠后端的核心不是代码量，而是清晰的边界、可预期的失败方式和能被追踪的运行状态。`;
  }
  if (story.category === "实用软件") {
    return `${story.title}\n\n这是一份可直接照着执行的效率工具实践记录，适合把重复、容易出错的工作整理成固定流程。\n\n## 一、先找到重复动作\n\n把一周内反复出现的任务列出来，例如批量改名、整理下载目录、生成日报和备份重要文件。优先自动化频率高、规则明确且容易验证的任务。\n\n## 二、用脚本替代手工操作\n\n\`\`\`powershell\n+Get-ChildItem .\\downloads -File |\n+  Where-Object { $_.Length -gt 10MB } |\n+  Sort-Object Length -Descending |\n+  Select-Object -First 20 Name, Length\n+\`\`\`\n\n脚本执行前先用只读模式预览结果，确认文件范围后再进行移动或删除。涉及重要资料时保留日志，并设置可恢复的备份。\n\n## 三、建立自己的工具清单\n\n为每个工具记录适用场景、输入输出和注意事项，避免只收藏链接却在真正需要时找不到。\n\n## 实践总结\n\n效率提升来自稳定的小流程，而不是一次性追逐复杂工具。先解决一个具体问题，再逐步扩展自动化范围。`;
  }
  return `${story.title}\n\n这是一个开源项目分享演示，重点说明如何让项目更容易被理解、运行和参与。\n\n## 项目目标\n\n先用一句话说明项目解决的问题，再列出核心功能、技术栈和当前限制。README 应该让第一次看到项目的人在几分钟内完成安装并运行示例。\n\n## 快速开始\n\n\`\`\`bash\n+git clone https://example.com/story-forest-demo.git\n+cd story-forest-demo\n+npm install\n+npm run dev\n+\`\`\`\n\n## 如何参与\n\n小问题可以先提交 issue，涉及行为变化的改动建议先讨论方案。提交 pull request 时说明修改原因、测试方式和可能影响，保持一个提交只解决一类问题。\n\n## 开源维护清单\n\n定期更新依赖、补充变更记录、检查示例是否还能运行，并对新贡献者保持清晰友好的反馈。\n\n## 项目总结\n\n开源不只是把代码放出来，更是把背景、决策和协作方式一起公开，让别人能够接着把项目变得更好。`;
}

function loadContent(story: StorySeed): { content: string; wordCount: number } {
  const content = STORY_CONTENT[story.slug] || (story.category === "前端开发" || story.category === "后端开发" || story.category === "实用软件" || story.category === "开源项目"
    ? buildCodeDemoContent(story)
    : story.summary);
  return { content, wordCount: content.replace(/\s+/g, "").length };
}

async function main() {
  console.log("🌱 开始 seed...");

  // 清空（开发期方便重置）
  await prisma.follow.deleteMany();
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
    const { content, wordCount } = loadContent(s);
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
