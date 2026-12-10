import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, Loader2, Plus, Target } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { ConfigNotice, PageBanner } from "@/components/AppShell";
import { SUBJECTS } from "@/lib/learning";
import { currentUserId, supabase } from "@/lib/supabase";

export const Route = createFileRoute("/goals")({
  head: () => ({
    meta: [
      { title: "目标看板 · 星芽学园" },
      { name: "description", content: "按科目查看学习目标与里程碑，标记已达成。" },
      { property: "og:title", content: "目标看板 · 星芽学园" },
      { property: "og:description", content: "按科目查看学习目标与里程碑，标记已达成。" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: GoalsPage,
});

type Goal = { id: string; subject: string; target_level: string; milestone: string | null; status: "active" | "achieved"; achieved_at: string | null };

function GoalsPage() {
  const [uid, setUid] = useState<string | null>(null);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(Boolean(supabase));
  const [subject, setSubject] = useState<string>(SUBJECTS[0]);
  const [target, setTarget] = useState("");
  const [milestone, setMilestone] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!supabase) return;
    try {
      const id = await currentUserId();
      setUid(id);
      if (!id) return;
      const { data, error } = await supabase.from("goals").select("*").eq("profile_id", id).order("created_at");
      if (error) throw error;
      setGoals(data as Goal[]);
    } catch (e) {
      toast.error("目标加载失败：" + (e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase || !uid) return;
    if (!target.trim()) { toast.error("请填写目标"); return; }
    setBusy(true);
    const { error } = await supabase.from("goals").insert({ profile_id: uid, subject, target_level: target.trim(), milestone: milestone.trim() || null });
    setBusy(false);
    if (error) { toast.error("添加失败：" + error.message); return; }
    setTarget(""); setMilestone("");
    toast.success("目标已添加");
    load();
  }

  async function achieve(g: Goal) {
    if (!supabase) return;
    const { error } = await supabase.from("goals").update({ status: "achieved", achieved_at: new Date().toISOString() }).eq("id", g.id);
    if (error) { toast.error("更新失败：" + error.message); return; }
    load();
  }

  const groups = SUBJECTS.map((s) => [s, goals.filter((g) => g.subject === s)] as const).filter(([, l]) => l.length);

  return (
    <>
      <PageBanner title="目标看板" subtitle="一小步一小步，把目标点亮" icon={Target} />
      {!supabase ? <ConfigNotice what="管理目标" /> : loading ? (
        <p className="flex items-center gap-2 text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />加载中…</p>
      ) : !uid ? (
        <div className="panel text-center text-sm text-muted-foreground">先在 <Link to="/profile" className="font-semibold text-primary underline">我的资料</Link> 保存昵称，再来设定目标。</div>
      ) : (
        <div className="grid gap-5">
          <form onSubmit={add} className="panel grid gap-3 sm:grid-cols-[auto_1fr_1fr_auto] sm:items-end">
            <label className="text-sm font-semibold">科目
              <select className="field mt-1" value={subject} onChange={(e) => setSubject(e.target.value)}>
                {SUBJECTS.map((s) => <option key={s}>{s}</option>)}
              </select>
            </label>
            <label className="text-sm font-semibold">目标
              <input className="field mt-1" placeholder="如：背会 20 首古诗" value={target} onChange={(e) => setTarget(e.target.value)} />
            </label>
            <label className="text-sm font-semibold">里程碑（选填）
              <input className="field mt-1" placeholder="如：先背 5 首" value={milestone} onChange={(e) => setMilestone(e.target.value)} />
            </label>
            <button className="btn" disabled={busy}><Plus className="h-4 w-4" />添加</button>
          </form>
          {groups.length === 0 && <p className="panel text-center text-sm text-muted-foreground">还没有目标，添加第一个吧。</p>}
          {groups.map(([s, list]) => (
            <section key={s}>
              <h2 className="mb-2 font-bold text-ink">{s}</h2>
              <ul className="grid gap-3 sm:grid-cols-2">
                {list.map((g) => {
                  const done = g.status === "achieved";
                  return (
                    <li key={g.id} className={`panel ${done ? "border-success bg-success-soft" : ""}`}>
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-semibold">{g.target_level}</p>
                        {done && <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-success px-2 py-0.5 text-xs font-semibold text-primary-foreground"><CheckCircle2 className="h-3.5 w-3.5" />已达成</span>}
                      </div>
                      {g.milestone && <p className="mt-1 text-sm text-muted-foreground">里程碑：{g.milestone}</p>}
                      {done && g.achieved_at ? (
                        <p className="mt-2 text-sm text-success-foreground">达成日期：{new Date(g.achieved_at).toLocaleDateString("zh-CN")}</p>
                      ) : (
                        <button className="btn btn-ghost mt-3" onClick={() => achieve(g)}>标记达成</button>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
