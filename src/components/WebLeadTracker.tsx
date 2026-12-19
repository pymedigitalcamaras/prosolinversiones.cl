"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const TRACK_ENDPOINT = "https://arm.77.216.168.126.sslip.io/api/public/web-event";
const CID_KEY = "senko_arm_cid";

function getClientId(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = params.get("cid");
    if (fromUrl && /^\d+$/.test(fromUrl)) {
      window.sessionStorage.setItem(CID_KEY, fromUrl);
      return fromUrl;
    }
    const stored = window.sessionStorage.getItem(CID_KEY);
    return stored && /^\d+$/.test(stored) ? stored : null;
  } catch {
    return null;
  }
}

function sendWebEvent(cid: string, event: string, label: string, path: string) {
  try {
    fetch(TRACK_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ client_id: Number(cid), event, label, path }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // ignore tracking failures
  }
}

export function WebLeadTracker() {
  const pathname = usePathname() || "/";
  const scrollSentRef = useRef<{ s50: boolean; s90: boolean }>({ s50: false, s90: false });

  useEffect(() => {
    const cid = getClientId();
    if (!cid) return;

    scrollSentRef.current = { s50: false, s90: false };
    sendWebEvent(cid, "page_view", document.title || pathname, pathname);

    const onClick = (ev: MouseEvent) => {
      const target = ev.target as HTMLElement | null;
      const el = target?.closest?.("a, button, summary, [role='button']") as HTMLElement | null;
      if (!el) return;
      const rawLabel =
        el.getAttribute("data-track") ||
        el.getAttribute("aria-label") ||
        el.innerText ||
        el.getAttribute("href") ||
        "";
      const label = rawLabel.replace(/\s+/g, " ").trim().slice(0, 100);
      if (label) sendWebEvent(cid, "click", label, pathname);
    };

    const onPlay = (ev: Event) => {
      const vid = ev.target as HTMLVideoElement | null;
      if (!vid || vid.tagName !== "VIDEO") return;
      const label = vid.getAttribute("title") || vid.getAttribute("aria-label") || vid.currentSrc.split("/").pop() || "Video PHIPSUN";
      sendWebEvent(cid, "video_play", label.slice(0, 100), pathname);
    };

    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      if (max <= 100) return;
      const pct = (window.scrollY / max) * 100;
      if (pct >= 50 && !scrollSentRef.current.s50) {
        scrollSentRef.current.s50 = true;
        sendWebEvent(cid, "scroll_50", "50%", pathname);
      }
      if (pct >= 88 && !scrollSentRef.current.s90) {
        scrollSentRef.current.s90 = true;
        sendWebEvent(cid, "scroll_90", "90%", pathname);
      }
    };

    document.addEventListener("click", onClick, true);
    document.addEventListener("play", onPlay, true);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("play", onPlay, true);
      window.removeEventListener("scroll", onScroll);
    };
  }, [pathname]);

  return null;
}
