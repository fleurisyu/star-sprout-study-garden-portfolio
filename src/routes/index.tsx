import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  beforeLoad: () => {
    throw redirect({ to: "/profile" });
  },
  head: () => ({
    meta: [
      { title: "星芽学园 · 小学中文学习助手" },
      { name: "description", content: "星芽学园：资料、目标、挖空练习与英语发音，陪伴三到六年级学习。" },
      { property: "og:title", content: "星芽学园 · 小学中文学习助手" },
      { property: "og:description", content: "陪伴三到六年级学习的中文助手。" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});
