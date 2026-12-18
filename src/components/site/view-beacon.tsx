"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

function browserId() {
  try {
    const key = "blog-visitor";
    const stored = localStorage.getItem(key);
    if (stored && /^[a-f0-9-]{36}$/.test(stored)) return stored;
    const id = crypto.randomUUID();
    localStorage.setItem(key, id);
    return id;
  } catch {
    return "";
  }
}

function useCounter<T>(url: string, page: string, body?: string) {
  const [result, setResult] = useState<T | null>(null);
  useEffect(() => {
    let active = true;
    // Defer until mount is confirmed, including React's development remount.
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(url, {
          method: "POST",
          headers: { "x-blog-visitor": browserId() },
          body,
          keepalive: true,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (active) setResult(data);
      } catch (error) {
        console.error("Failed to record view", url, error);
      }
    }, 0);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [url, page, body]);
  return result;
}

export function SiteStats({ english }: { english: boolean }) {
  const pathname = usePathname();
  const stats = useCounter<{ visits: number; visitors: number }>("/api/visits", pathname);
  if (!stats) return null;
  return (
    <span className="whitespace-nowrap tabular-nums">
      {english
        ? `${stats.visitors} visitors · ${stats.visits} page views`
        : `访客 ${stats.visitors} · 访问量 ${stats.visits}`}
    </span>
  );
}

export function ViewBeacon({ id, initial }: { id: string; initial: number }) {
  const stats = useCounter<{ viewCount: number }>("/api/views", id, id);
  return <span>{stats?.viewCount ?? initial} 次阅读</span>;
}
