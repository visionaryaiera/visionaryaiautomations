import { Link } from "@tanstack/react-router";
import { MessageCircle, Stethoscope, ListChecks, Sparkles } from "lucide-react";
import type { Guide } from "@/lib/guides";

export const GuideIcon = ({ icon, className = "size-5" }: { icon: Guide["icon"]; className?: string }) =>
  icon === "stethoscope" ? (
    <Stethoscope className={className} />
  ) : icon === "list" ? (
    <ListChecks className={className} />
  ) : (
    <MessageCircle className={className} />
  );

/** Header + footer shared by the guides pages (same look as the service / industry pages). */
export function GuideLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-canvas text-neutral-100 antialiased">
      <header className="sticky top-0 z-40 border-b border-white/5 bg-canvas/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-neutral-200 hover:text-white">
            <img src="/logo-mark.png" alt="Visionary AI Automations" className="size-8 rounded-md object-cover ring-1 ring-white/10" />
            Visionary AI
          </Link>
          <nav className="flex items-center gap-4 text-xs text-zinc-400">
            <a href="/#services" className="hidden hover:text-white sm:inline">Services</a>
            <a href="/#pricing" className="hidden hover:text-white sm:inline">Pricing</a>
            <Link to="/guides" className="hover:text-white">Guides</Link>
            <Link
              to="/trial"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-3.5 py-2 font-semibold text-white hover:bg-[#20BF5B]"
            >
              <Sparkles className="size-3.5" /> Free trial
            </Link>
          </nav>
        </div>
      </header>
      {children}
      <footer className="border-t border-white/5">
        <div className="mx-auto grid max-w-6xl gap-8 px-6 py-12 text-sm text-zinc-500 sm:grid-cols-3">
          <div>
            <p className="font-semibold text-neutral-200">Visionary AI Automations</p>
            <address className="mt-2 not-italic leading-relaxed">
              HMT Nagar, Nacharam, Hyderabad
              <br />
              <a href="tel:+919491071248" className="hover:text-zinc-300">+91 94910 71248</a>
            </address>
          </div>
          <ul className="space-y-1 text-xs">
            {["Meta-verified business", "MSME (Udyam) registered", "GST registered"].map((b) => (
              <li key={b} className="flex items-center gap-1.5">
                <span className="text-[#25D366]">✓</span> {b}
              </li>
            ))}
          </ul>
          <ul className="space-y-1 text-xs">
            <li><Link to="/guides" className="hover:text-zinc-300">All guides</Link></li>
            <li><a href="/#services" className="hover:text-zinc-300">Services</a></li>
            <li><Link to="/privacy" className="hover:text-zinc-300">Privacy</Link></li>
            <li><Link to="/terms" className="hover:text-zinc-300">Terms</Link></li>
          </ul>
        </div>
      </footer>
    </div>
  );
}
