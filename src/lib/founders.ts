import type { Who } from "@/components/landing/FounderSticker";

/** The founder's portfolio, LinkedIn and GitHub (used by the footer sticker and the about page). */
export const FOUNDER_LINKS: Record<Who, { name: string; links: { label: string; href: string }[] }> = {
  vaidik: {
    name: "vaidik",
    links: [
      { label: "portfolio", href: "https://vaidik.tech" },
      { label: "linkedin", href: "https://linkedin.com/in/vaidiksule" },
      { label: "github", href: "https://github.com/vaidiksule" },
    ],
  },
};
