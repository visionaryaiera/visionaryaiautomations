import { useState } from "react";
import { Link2, Share2, Check } from "lucide-react";
import { shareUrl, trackDemo } from "@/lib/demo/attribution";

/** Copy / native share / WhatsApp / Facebook / LinkedIn — all free, link-only (no personal data). */
export function ShareBar({ path, title }: { path: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const text = `${title} — try it free: `;
  const btn =
    "inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-accent-cyan/50 hover:text-white";

  async function copy() {
    try {
      await navigator.clipboard.writeText(shareUrl(path, "copy"));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
      trackDemo("demo_share", { method: "copy", path });
    } catch {
      /* clipboard blocked — ignore */
    }
  }
  async function native() {
    const url = shareUrl(path, "native");
    trackDemo("demo_share", { method: "native", path });
    if (navigator.share) await navigator.share({ title, text, url }).catch(() => {});
    else copy();
  }
  const open = (method: string, href: string) => () => {
    trackDemo("demo_share", { method, path });
    window.open(href, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" onClick={copy} className={btn} aria-label="Copy demo link">
        {copied ? <Check className="size-3.5 text-[#25D366]" /> : <Link2 className="size-3.5" />}
        {copied ? "Copied" : "Copy link"}
      </button>
      <button type="button" onClick={native} className={btn} aria-label="Share demo">
        <Share2 className="size-3.5" /> Share
      </button>
      <button
        type="button"
        className={btn}
        onClick={open(
          "whatsapp",
          `https://wa.me/?text=${encodeURIComponent(text + shareUrl(path, "whatsapp"))}`,
        )}
      >
        WhatsApp
      </button>
      <button
        type="button"
        className={btn}
        onClick={open(
          "facebook",
          `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl(path, "facebook"))}`,
        )}
      >
        Facebook
      </button>
      <button
        type="button"
        className={btn}
        onClick={open(
          "linkedin",
          `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl(path, "linkedin"))}`,
        )}
      >
        LinkedIn
      </button>
    </div>
  );
}
