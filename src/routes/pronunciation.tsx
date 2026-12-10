import { createFileRoute } from "@tanstack/react-router";
import { Volume2 } from "lucide-react";
import { useState } from "react";
import { PageBanner } from "@/components/AppShell";

export const Route = createFileRoute("/pronunciation")({
  head: () => ({
    meta: [
      { title: "英语发音 · 星芽学园" },
      { name: "description", content: "输入英语单词，查看音标位置，发音功能即将推出。" },
      { property: "og:title", content: "英语发音 · 星芽学园" },
      { property: "og:description", content: "输入英语单词，查看音标位置，发音功能即将推出。" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PronunciationPage,
});

function PronunciationPage() {
  const [word, setWord] = useState("");
  const w = word.trim();
  return (
    <>
      <PageBanner title="英语发音" subtitle="输入单词，一起读一读" icon={Volume2} />
      <div className="panel grid gap-4">
        <label className="text-sm font-semibold" htmlFor="word">英语单词</label>
        <input id="word" className="field text-lg" placeholder="例如：apple" value={word} onChange={(e) => setWord(e.target.value.replace(/[^A-Za-z' -]/g, ""))} />
        <div className="rounded-xl border border-dashed border-border bg-muted p-4">
          <p className="text-2xl font-bold text-ink">{w || "—"}</p>
          <p className="mt-1 text-muted-foreground">音标：/ 暂未提供 /</p>
        </div>
        <div>
          <button className="btn" disabled aria-describedby="tts-note"><Volume2 className="h-4 w-4" />播放发音</button>
          <p id="tts-note" className="mt-2 text-sm text-muted-foreground">发音服务尚未接入，播放按钮暂不可用。</p>
        </div>
      </div>
    </>
  );
}
