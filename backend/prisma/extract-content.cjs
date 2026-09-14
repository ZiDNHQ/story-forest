// 一次性脚本：从原静态站 story/story-N.html 抽取正文段落，输出到 story-content.json
// 跑完就可以删除原 story/ 和 工程/ 目录了
// 用法: node prisma/extract-content.cjs
const fs = require("fs");
const path = require("path");

const STATIC_DIR = path.resolve(__dirname, "../../../story");
const OUT_FILE = path.join(__dirname, "story-content.json");

const SLUGS = Array.from({ length: 11 }, (_, i) => `story-${i + 1}`);

function extractContent(htmlFile) {
  const filePath = path.join(STATIC_DIR, htmlFile);
  if (!fs.existsSync(filePath)) return null;
  const html = fs.readFileSync(filePath, "utf-8");

  // 截取正文 section 区域
  const startIdx = html.indexOf('class="py-10 bg-neutral-50"');
  const endIdx = html.indexOf("<!-- 页脚", startIdx === -1 ? 0 : startIdx);
  const section = startIdx === -1 || endIdx === -1 ? html : html.slice(startIdx, endIdx);

  // 匹配 <p>...</p>，去标签后拼段落
  const matches = [...section.matchAll(/<p>([\s\S]*?)<\/p>/g)];
  if (matches.length === 0) return null;
  const paragraphs = matches
    .map((m) => m[1].replace(/<[^>]+>/g, "").trim())
    .filter(Boolean);
  return paragraphs.join("\n\n");
}

const result = {};
for (const slug of SLUGS) {
  const content = extractContent(`${slug}.html`);
  if (content) {
    result[slug] = content;
    console.log(`  ${slug}: ${content.replace(/\s+/g, "").length} 字`);
  } else {
    console.log(`  ${slug}: 未找到正文`);
  }
}

fs.writeFileSync(OUT_FILE, JSON.stringify(result, null, 2), "utf-8");
console.log(`\n✅ 已写入 ${OUT_FILE}（共 ${Object.keys(result).length} 个故事）`);
