import Link from "next/link";
import { ArrowRight, Rss } from "lucide-react";

import { DotName } from "@/components/home/dot-name";
import styles from "@/components/home/home.module.css";
import { formatDate } from "@/lib/date";
import { GITHUB_URL } from "@/lib/links";
import { getSettings } from "@/lib/settings";
import { SETTINGS } from "@/lib/settings-keys";
import { countPublishedArticles, listPublishedArticles } from "@/server/queries/articles";
import { getSiteMeta } from "@/server/queries/site";

const POST_COUNT = 7;

export default async function HomePage() {
  const [meta, articles, total, home] = await Promise.all([
    getSiteMeta(),
    listPublishedArticles({ take: POST_COUNT }),
    countPublishedArticles(),
    getSettings([SETTINGS.HOME_HERO_TITLE, SETTINGS.HOME_HERO_LEDE]),
  ]);
  const fullName = (home[SETTINGS.HOME_HERO_TITLE] as string) || meta.name;
  const lede = (home[SETTINGS.HOME_HERO_LEDE] as string) || meta.description;

  const [lead, ...rest] = articles;

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6">
      <section className={styles.hero}>
        <DotName text={meta.name} className={styles.name} />
        <div className={styles.id}>
          <h1>{fullName}</h1>
          {lede ? <p className={styles.lede}>{lede}</p> : null}
          <dl className={styles.now}>
            {lead ? (
              <>
                <dt>在写</dt>
                <dd>
                  {total} 篇文章，最近一篇是
                  <Link href={`/articles/${lead.slug}`}>《{lead.title}》</Link>
                </dd>
              </>
            ) : null}
          </dl>
          <div className={styles.links}>
            <a className={`${styles.btn} ${styles.btnPrimary}`} href={GITHUB_URL} target="_blank" rel="noreferrer">
              GitHub
            </a>
            <a className={styles.btn} href="/rss.xml">
              <Rss className="h-3.5 w-3.5" aria-hidden />
              RSS
            </a>
          </div>
        </div>
      </section>

      {lead ? (
        <section>
          <div className={styles.secHead}>
            <h2>文章</h2>
            <Link href="/archive">
              全部 {total} 篇 <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
          <div className={styles.writing}>
            <Link href={`/articles/${lead.slug}`} className={`${styles.lead} ${styles.reveal}`}>
              <span className={styles.leadDate}>{lead.publishedAt ? formatDate(lead.publishedAt) : ""} · 最新 · {lead.viewCount} 次阅读</span>
              <h3>{lead.title}</h3>
              {lead.summary ? <p className="line-clamp-4">{lead.summary}</p> : null}
              <span className={styles.leadMore}>
                阅读全文 <ArrowRight className="h-4 w-4" aria-hidden />
              </span>
            </Link>
            <ul className={styles.posts}>
              {rest.map((a) => (
                <li key={a.id}>
                  <Link href={`/articles/${a.slug}`}>
                    <time className={styles.postDate} dateTime={a.publishedAt?.toISOString()}>
                      {a.publishedAt ? formatDate(a.publishedAt) : ""}<span className="ml-2 inline-block sm:ml-0 sm:block">{a.viewCount} 次阅读</span>
                    </time>
                    <span className={styles.postTitle}>{a.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : (
        <p className="py-20 text-center text-[var(--color-foreground-muted)]">还没有发布文章。</p>
      )}
    </div>
  );
}
