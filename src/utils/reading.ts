export interface ReadingStats {
  /** 中文字符 + 英文/数字单词总数。 */
  words: number;
  /** 预计阅读分钟数（向上取整，最少 1 分钟）。 */
  minutes: number;
}

const HAN_CHAR = /\p{Script=Han}/gu;
const LATIN_WORD = /[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g;

/**
 * 把 Markdown 转成适合统计与搜索的纯文本：
 * 去掉代码块、HTML 标签、Markdown 标记和链接地址，保留可读文字。
 */
export const markdownToPlainText = (markdown: string): string => {
  let text = markdown.replace(/\r\n?/g, '\n');

  // 去掉围栏代码块（``` / ~~~），包括 ```ts 这种带语言标记的写法。
  text = text.replace(/^[ \t]*(`{3,}|~{3,})[^\n]*\n[\s\S]*?^[ \t]*\1[ \t]*$/gm, ' ');
  // 兜底：未闭合的围栏代码块从开头起整段忽略。
  text = text.replace(/^[ \t]*(`{3,}|~{3,})[\s\S]*$/m, ' ');

  // 去掉自定义 HTML 标签，保留标签内文字。
  text = text.replace(/<[^>]+>/g, ' ');

  // 图片只保留 alt 文字；链接只保留链接文字。
  text = text.replace(/!\[([^\]]*)\]\([^)]*\)/g, ' $1 ');
  text = text.replace(/\[([^\]]+)\]\([^)]*\)/g, ' $1 ');
  text = text.replace(/\[([^\]]+)\]\[[^\]]*\]/g, ' $1 ');
  text = text.replace(/^[ \t]*\[[^\]]+\]:[ \t]*\S+.*$/gm, ' ');

  // 自动链接 <https://...> 直接移除地址。
  text = text.replace(/<?https?:\/\/[^\s>)]+>?/g, ' ');

  // 去掉常见 Markdown 行首标记与强调/删除线/行内代码标记。
  text = text.replace(/^[ \t]*(?:#{1,6}[ \t]+|>[ \t]?|[-*+][ \t]+|\d+[.)][ \t]+)/gm, '');
  text = text.replace(/^[ \t]*(?:[-*_][ \t]*){3,}$/gm, ' ');
  text = text.replace(/[*_~`]+/g, '');

  return text
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
};

/** 按中文 400 字/分钟、英文 200 词/分钟估算阅读时长。 */
export const getReadingStats = (markdown: string): ReadingStats => {
  const text = markdownToPlainText(markdown);
  const hanCount = text.match(HAN_CHAR)?.length ?? 0;
  const latinCount = text.replace(HAN_CHAR, ' ').match(LATIN_WORD)?.length ?? 0;
  const words = hanCount + latinCount;
  const minutes = Math.max(1, Math.ceil(hanCount / 400 + latinCount / 200));

  return { words, minutes };
};
