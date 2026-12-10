export const SUBJECTS = ["语文", "数学", "英语", "科学", "道德与法治", "美术", "音乐", "体育"] as const;
export const GRADES = [3, 4, 5, 6] as const;

export const AVATAR_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];
export const AVATAR_MAX_BYTES = 2 * 1024 * 1024;

export function isValidGrade(g: unknown): boolean {
  return typeof g === "number" && Number.isInteger(g) && g >= 3 && g <= 6;
}

export function validateAvatar(file: { type: string; size: number }): string | null {
  if (!AVATAR_TYPES.includes(file.type)) return "仅支持 PNG、JPG、WebP、GIF 图片";
  if (file.size > AVATAR_MAX_BYTES) return "图片不能超过 2MB";
  return null;
}

export type Segment = { kind: "text"; text: string } | { kind: "blank"; n: number };

/** Splits "小明有{{1}}个苹果" into text and numbered blank segments. */
export function parsePrompt(prompt: string): Segment[] {
  const out: Segment[] = [];
  const re = /\{\{(\d+)\}\}/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(prompt))) {
    if (m.index > last) out.push({ kind: "text", text: prompt.slice(last, m.index) });
    out.push({ kind: "blank", n: Number(m[1]) });
    last = m.index + m[0].length;
  }
  if (last < prompt.length) out.push({ kind: "text", text: prompt.slice(last) });
  return out;
}

const norm = (s: string) => s.trim().replace(/\s+/g, " ").toLowerCase();

/** answerKey maps blank number (as string) to accepted answers. */
export function checkAnswers(
  answerKey: Record<string, string | string[]>,
  input: Record<number, string>,
): Record<number, boolean> {
  const res: Record<number, boolean> = {};
  for (const [k, v] of Object.entries(answerKey)) {
    const accepted = (Array.isArray(v) ? v : [v]).map(norm);
    res[Number(k)] = accepted.includes(norm(input[Number(k)] ?? ""));
  }
  return res;
}
