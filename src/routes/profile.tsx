import { createFileRoute } from "@tanstack/react-router";
import { ImagePlus, Loader2, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ConfigNotice, PageBanner } from "@/components/AppShell";
import { Mascot } from "@/components/Mascot";
import { AVATAR_TYPES, GRADES, SUBJECTS, isValidGrade, validateAvatar } from "@/lib/learning";
import { currentUserId, ensureSession, supabase } from "@/lib/supabase";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "我的资料 · 星芽学园" },
      { name: "description", content: "设置头像、昵称、年级与擅长和待加强科目。" },
      { property: "og:title", content: "我的资料 · 星芽学园" },
      { property: "og:description", content: "设置头像、昵称、年级与擅长和待加强科目。" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ProfilePage,
});

type Form = { name: string; age: string; grade: number | null; strong: string[]; weak: string[]; avatarPath: string | null };
const empty: Form = { name: "", age: "", grade: null, strong: [], weak: [], avatarPath: null };

function ProfilePage() {
  const [form, setForm] = useState<Form>(empty);
  const [loading, setLoading] = useState(Boolean(supabase));
  const [saving, setSaving] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [errors, setErrors] = useState<Partial<Record<"name" | "age" | "grade" | "subjects" | "avatar", string>>>({});

  useEffect(() => {
    (async () => {
      if (!supabase) return;
      try {
        const uid = await currentUserId();
        if (!uid) return;
        const { data, error } = await supabase.from("profiles").select("*").eq("id", uid).maybeSingle();
        if (error) throw error;
        if (data) {
          setForm({ name: data.name ?? "", age: data.age?.toString() ?? "", grade: data.grade, strong: data.strong_subjects ?? [], weak: data.weak_subjects ?? [], avatarPath: data.avatar_url });
          if (data.avatar_url) {
            const s = await supabase.storage.from("avatars").createSignedUrl(data.avatar_url, 3600);
            if (s.data) setPreview(s.data.signedUrl);
          }
        }
      } catch (e) {
        toast.error("资料加载失败：" + (e as Error).message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const toggle = (key: "strong" | "weak", s: string) =>
    setForm((f) => ({ ...f, [key]: f[key].includes(s) ? f[key].filter((x) => x !== s) : [...f[key], s] }));

  function pickFile(f: File | undefined) {
    if (!f) return;
    const err = validateAvatar(f);
    if (err) return setErrors((e) => ({ ...e, avatar: err }));
    setErrors((e) => ({ ...e, avatar: "" }));
    setFile(f);
    setPreview(URL.createObjectURL(f));
  }

  function validate() {
    const e: Partial<Record<"name" | "age" | "grade" | "subjects" | "avatar", string>> = {};
    if (!form.name.trim()) e.name = "请填写昵称";
    else if (form.name.trim().length > 12) e.name = "昵称最多 12 个字";
    const age = Number(form.age);
    if (form.age && (!Number.isInteger(age) || age < 6 || age > 14)) e.age = "年龄请填 6–14 之间的整数";
    if (!isValidGrade(form.grade)) e.grade = "请选择三到六年级";
    if (form.strong.some((s) => form.weak.includes(s))) e.subjects = "同一科目不能既擅长又待加强";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function save(ev: React.FormEvent) {
    ev.preventDefault();
    if (!supabase || !validate()) return;
    setSaving(true);
    try {
      const uid = await ensureSession();
      let avatarPath = form.avatarPath;
      if (file) {
        const ext = (file.type.split("/")[1] ?? "png").replace("jpeg", "jpg");
        avatarPath = `${uid}/avatar-${Date.now()}.${ext}`;
        const up = await supabase.storage.from("avatars").upload(avatarPath, file, { contentType: file.type, upsert: true });
        if (up.error) throw up.error;
      }
      const { error } = await supabase.from("profiles").upsert({
        id: uid, name: form.name.trim(), age: form.age ? Number(form.age) : null, grade: form.grade,
        strong_subjects: form.strong, weak_subjects: form.weak, avatar_url: avatarPath,
      });
      if (error) throw error;
      setForm((f) => ({ ...f, avatarPath }));
      setFile(null);
      toast.success("资料已保存");
    } catch (e) {
      toast.error("保存失败：" + (e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageBanner title="我的资料" subtitle="用昵称就好，不需要填写真实姓名哦" icon={UserRound} />
      {!supabase && <div className="mb-4"><ConfigNotice what="保存资料" /></div>}
      {loading ? (
        <p className="flex items-center gap-2 text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />正在加载资料…</p>
      ) : (
        <form onSubmit={save} noValidate className="grid gap-5">
          <section className="panel flex flex-wrap items-center gap-4">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-secondary">
              {preview ? <img src={preview} alt="头像预览" className="h-full w-full object-cover" /> : <Mascot className="h-16 w-16" />}
            </div>
            <div className="min-w-0">
              <label className="btn btn-ghost cursor-pointer focus-within:outline-2 focus-within:outline-ring">
                <ImagePlus className="h-4 w-4" aria-hidden />选择头像
                <input type="file" accept={AVATAR_TYPES.join(",")} className="sr-only" onChange={(e) => pickFile(e.target.files?.[0])} />
              </label>
              <p className="mt-1 text-xs text-muted-foreground">PNG / JPG / WebP / GIF，2MB 以内。可用卡通图，不建议用真实照片。</p>
              {errors.avatar && <p className="mt-1 text-sm text-destructive">{errors.avatar}</p>}
            </div>
          </section>

          <section className="panel grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className="mb-1 block text-sm font-semibold">昵称</label>
              <input id="name" className="field" placeholder="例如：小星星" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} aria-invalid={!!errors.name} />
              {errors.name && <p className="mt-1 text-sm text-destructive">{errors.name}</p>}
            </div>
            <div>
              <label htmlFor="age" className="mb-1 block text-sm font-semibold">年龄（选填）</label>
              <input id="age" inputMode="numeric" className="field" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} aria-invalid={!!errors.age} />
              {errors.age && <p className="mt-1 text-sm text-destructive">{errors.age}</p>}
            </div>
            <fieldset className="sm:col-span-2">
              <legend className="mb-2 text-sm font-semibold">年级</legend>
              <div className="flex flex-wrap gap-2">
                {GRADES.map((g) => (
                  <button type="button" key={g} className="chip" aria-pressed={form.grade === g} onClick={() => setForm({ ...form, grade: g })}>{g} 年级</button>
                ))}
              </div>
              {errors.grade && <p className="mt-1 text-sm text-destructive">{errors.grade}</p>}
            </fieldset>
          </section>

          <section className="panel grid gap-4">
            {(["strong", "weak"] as const).map((k) => (
              <fieldset key={k}>
                <legend className="mb-2 text-sm font-semibold">{k === "strong" ? "擅长科目" : "待加强科目"}</legend>
                <div className="flex flex-wrap gap-2">
                  {SUBJECTS.map((s) => (
                    <button type="button" key={s} className="chip" aria-pressed={form[k].includes(s)} onClick={() => toggle(k, s)}>{s}</button>
                  ))}
                </div>
              </fieldset>
            ))}
            {errors.subjects && <p className="text-sm text-destructive">{errors.subjects}</p>}
          </section>

          <div>
            <button type="submit" className="btn w-full sm:w-auto" disabled={!supabase || saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}{saving ? "保存中…" : "保存资料"}
            </button>
          </div>
        </form>
      )}
    </>
  );
}
