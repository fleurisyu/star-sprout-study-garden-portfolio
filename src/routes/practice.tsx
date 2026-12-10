import { createFileRoute } from "@tanstack/react-router";
import { BookOpenCheck, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { ConfigNotice, PageBanner } from "@/components/AppShell";
import { GRADES, SUBJECTS, checkAnswers, parsePrompt } from "@/lib/learning";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/practice")({
  head: () => ({
    meta: [
      { title: "挖空练习 · 星芽学园" },
      { name: "description", content: "按年级和科目做已审核的挖空练习，即时检验答案。" },
      { property: "og:title", content: "挖空练习 · 星芽学园" },
      { property: "og:description", content: "按年级和科目做已审核的挖空练习，即时检验答案。" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PracticePage,
});

type Card = { id: string; subject: string; grade: number; prompt_text: string; blanks: unknown; answer_key: Record<string, string | string[]> };

function PracticePage() {
  const [grade, setGrade] = useState<number>(3);
  const [subject, setSubject] = useState<string>("语文");
  const [cards, setCards] = useState<Card[]>([]);
  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState<Record<number, string>>({});
  const [result, setResult] = useState<Record<number, boolean> | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) return;
    setLoading(true); setErr(null);
    supabase.from("cards").select("id,subject,grade,prompt_text,blanks,answer_key")
      .eq("reviewed", true).eq("grade", grade).eq("subject", subject)
      .then(({ data, error }) => {
        if (error) setErr(error.message);
        setCards((data as Card[]) ?? []); setIdx(0); setInput({}); setResult(null); setLoading(false);
      });
  }, [grade, subject]);

  const card = cards[idx];
  const next = () => { setIdx((i) => (i + 1) % cards.length); setInput({}); setResult(null); };

  return (
    <>
      <PageBanner title="挖空练习" subtitle="填一填，检验一下自己" icon={BookOpenCheck} />
      <div className="panel mb-5 grid gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="年级">
          {GRADES.map((g) => <button key={g} className="chip" aria-pressed={grade === g} onClick={() => setGrade(g)}>{g} 年级</button>)}
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="科目">
          {SUBJECTS.slice(0, 4).map((s) => <button key={s} className="chip" aria-pressed={subject === s} onClick={() => setSubject(s)}>{s}</button>)}
        </div>
      </div>
      {!supabase ? <ConfigNotice what="读取练习题" /> : loading ? (
        <p className="flex items-center gap-2 text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />加载题目…</p>
      ) : err ? <p className="panel text-destructive">题目加载失败：{err}</p> : !card ? (
        <div className="panel text-center text-sm text-muted-foreground">这个年级和科目暂时还没有审核通过的题目，换一个试试吧。</div>
      ) : (
        <div className="panel">
          <p className="mb-3 text-xs text-muted-foreground">第 {idx + 1} / {cards.length} 题</p>
          <p className="text-lg leading-[3rem]">
            {parsePrompt(card.prompt_text).map((seg, i) => seg.kind === "text" ? <span key={i}>{seg.text}</span> : (
              <span key={i} className="mx-1 inline-flex items-center gap-1 align-middle">
                <span className="text-xs font-bold text-primary">{seg.n}</span>
                <input aria-label={`第 ${seg.n} 空`} className={`field w-24 ${result ? (result[seg.n] ? "border-success" : "border-destructive") : ""}`}
                  value={input[seg.n] ?? ""} onChange={(e) => setInput({ ...input, [seg.n]: e.target.value })} />
              </span>
            ))}
          </p>
          {result && (
            <p className={`mt-3 text-sm font-semibold ${Object.values(result).every(Boolean) ? "text-success-foreground" : "text-destructive"}`}>
              {Object.values(result).every(Boolean) ? "全部正确！" : `有 ${Object.values(result).filter((x) => !x).length} 个空需要再想想`}
            </p>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            <button className="btn" onClick={() => setResult(checkAnswers(card.answer_key, input))}>检验答案</button>
            <button className="btn btn-ghost" onClick={next} disabled={cards.length < 2}>下一题</button>
          </div>
        </div>
      )}
    </>
  );
}
