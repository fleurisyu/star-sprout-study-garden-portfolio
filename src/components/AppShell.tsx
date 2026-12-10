import { Link } from "@tanstack/react-router";
import { BookOpenCheck, Target, UserRound, Volume2 } from "lucide-react";
import type { ReactNode } from "react";
import { Mascot } from "./Mascot";
import { isSupabaseConfigured } from "@/lib/supabase";

const NAV = [
  { to: "/profile", label: "我的资料", icon: UserRound },
  { to: "/goals", label: "目标看板", icon: Target },
  { to: "/practice", label: "挖空练习", icon: BookOpenCheck },
  { to: "/pronunciation", label: "英语发音", icon: Volume2 },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground md:flex">
      <aside className="hidden md:flex md:w-24 lg:w-28 shrink-0 flex-col items-center gap-2 border-r border-border bg-card py-5 sticky top-0 h-screen">
        <Mascot className="h-12 w-12" />
        <span className="mb-4 text-xs font-bold text-ink">星芽学园</span>
        {NAV.map(({ to, label, icon: Icon }) => (
          <Link key={to} to={to} className="nav-item" activeProps={{ className: "nav-item-active" }}>
            <Icon className="h-6 w-6" aria-hidden />
            <span className="text-xs">{label}</span>
          </Link>
        ))}
      </aside>
      <div className="flex-1 min-w-0 pb-24 md:pb-8">
        {!isSupabaseConfigured && (
          <div role="status" className="border-b border-border bg-accent px-4 py-2 text-sm text-accent-foreground">
            尚未连接 Supabase：请设置 VITE_SUPABASE_URL 与 VITE_SUPABASE_PUBLISHABLE_KEY（见 README）。当前仅可预览版式，无法保存。
          </div>
        )}
        <main className="mx-auto w-full max-w-4xl px-4 py-5 md:px-8">{children}</main>
      </div>
      <nav aria-label="主导航" className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t border-border bg-card md:hidden">
        {NAV.map(({ to, label, icon: Icon }) => (
          <Link key={to} to={to} className="nav-item rounded-none" activeProps={{ className: "nav-item-active" }}>
            <Icon className="h-6 w-6" aria-hidden />
            <span className="text-xs">{label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}

export function PageBanner({ title, subtitle, icon: Icon }: { title: string; subtitle: string; icon: typeof Target }) {
  return (
    <header className="banner mb-6 flex items-center gap-4 overflow-hidden rounded-2xl border border-border p-5">
      <div className="min-w-0 flex-1">
        <p className="mb-1 flex items-center gap-2 text-sm text-ink/70"><Icon className="h-4 w-4" aria-hidden />星芽学园</p>
        <h1 className="text-2xl font-bold text-ink">{title}</h1>
        <p className="mt-1 text-sm text-ink/75">{subtitle}</p>
      </div>
      <Mascot className="h-20 w-20 shrink-0" />
    </header>
  );
}

export function ConfigNotice({ what }: { what: string }) {
  return (
    <div className="rounded-xl border border-dashed border-border bg-card p-6 text-center text-sm text-muted-foreground">
      连接自有 Supabase 后即可{what}。请按 README 设置环境变量并运行迁移。
    </div>
  );
}
