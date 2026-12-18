import Link from "next/link";
import { ArrowRight, ArrowUpRight, Eye } from "lucide-react";

import { DotName } from "@/components/home/dot-name";
import styles from "@/components/home/home.module.css";
import { formatDate } from "@/lib/date";
import { GITHUB_URL } from "@/lib/links";
import { getSettings } from "@/lib/settings";
import { SETTINGS } from "@/lib/settings-keys";
import { countPublishedArticles, listPublishedArticles } from "@/server/queries/articles";
import { getSiteMeta } from "@/server/queries/site";

const POST_COUNT = 7;

function openingSentence(summary: string) {
  return summary.match(/^.{16,}?[。！？][”」』]?/u)?.[0] ?? summary;
}

export default async function HomePage() {
  const [meta, articles, total, home] = await Promise.all([
    getSiteMeta(),
    listPublishedArticles({ take: POST_COUNT }),
    countPublishedArticles(),
    getSettings([SETTINGS.HOME_HERO_TITLE, SETTINGS.HOME_HERO_LEDE]),
  ]);
  const fullName = (home[SETTINGS.HOME_HERO_TITLE] as string) || meta.name;
  const lede = (home[SETTINGS.HOME_HERO_LEDE] as string) || meta.description;

  return (
    <div className={`mx-auto max-w-5xl px-5 sm:px-6 ${styles.journal}`}>
      <section className={styles.intro}>
        <DotName text={meta.name} className={styles.signature} />
        <div className={styles.bio}>
          <h1>{fullName}</h1>
          {lede ? <p>{lede}</p> : null}
        </div>
        <div className={styles.contacts}>
          <a href={GITHUB_URL} target="_blank" rel="noreferrer">
            GitHub <ArrowUpRight size={14} aria-hidden />
          </a>
          <a href="/rss.xml">RSS</a>
        </div>
      </section>

      {articles.length ? (
        <section>
          <div className={styles.indexHead}>
            <h2>最近文章</h2>
            <Link href="/archive">
              全部 {total} 篇 <ArrowRight size={15} aria-hidden />
            </Link>
          </div>
          <ol className={styles.entries}>
            {articles.map((article, index) => (
              <li key={article.id}>
                <Link href={`/articles/${article.slug}`}>
                  <div className={styles.byline}>
                    {article.publishedAt ? (
                      <time dateTime={article.publishedAt.toISOString()}>{formatDate(article.publishedAt)}</time>
                    ) : null}
                    <span className={styles.views} title={`${article.viewCount} 次阅读`}>
                      <Eye size={15} strokeWidth={1.6} aria-hidden />
                      {article.viewCount}
                      <span className="sr-only">次阅读</span>
                    </span>
                  </div>
                  <div>
                    <h3>{article.title}</h3>
                    {article.summary ? (
                      <p>{index === 0 ? article.summary : openingSentence(article.summary)}</p>
                    ) : null}
                  </div>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      ) : (
        <p className="py-20 text-center text-[var(--color-foreground-muted)]">还没有发布文章。</p>
      )}
    </div>
  );
}
