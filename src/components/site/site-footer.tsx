import { SiteStats } from "./view-beacon";
import { Rss } from "lucide-react";

import { GITHUB_URL } from "@/lib/links";

export function SiteFooter({ siteName, footerText, rss = true, english = false }: { siteName: string; footerText: string; rss?: boolean; english?: boolean }) {
  return (
    <footer className="mt-24 border-t border-[var(--color-border)]">
      <div className="mx-auto flex flex-wrap max-w-5xl items-center justify-between gap-4 px-4 py-8 text-[13px] text-[var(--color-foreground-subtle)] sm:px-6">
        <p>
          © {new Date().getFullYear()} {siteName}
          {footerText ? <span className="ml-3">{footerText}</span> : null}
        </p>
        <SiteStats english={english} />
        <div className="flex items-center gap-5">
          <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="hover:text-[var(--color-foreground)]">
            GitHub
          </a>
          {rss ? (
            <a href="/rss.xml" className="inline-flex items-center gap-1.5 hover:text-[var(--color-foreground)]">
              <Rss className="h-3.5 w-3.5" aria-hidden />
              RSS
            </a>
          ) : null}
        </div>
      </div>
    </footer>
  );
}
