"use client";
/* eslint-disable @next/next/no-img-element */
// Path: src/components/LeaderboardView.tsx  (replace the old file)
// Figma match. Sizes use --u (1 Figma px). --u is set on the page (see leaderboard/page.tsx).
//  - Top 100 players are listed (ranks 01..100, top 3 get a crown).
//  - 10 rows are visible, the other 90 appear by scrolling inside the table.
//  - "Your position" is ALWAYS shown at the bottom: logged-in players see their real rank,
//    signed-out visitors see a message telling them how to get on the board (Figma).

import { useEffect, useState } from "react";
import Image from "next/image";
import { assets, site } from "@/config/site";

/** Phones and small tablets (below Tailwind md = 768px) get a compact layout. Desktop layout is untouched. */
function useIsCompact() {
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const m = window.matchMedia("(max-width: 767px)");
    const update = () => setCompact(m.matches);
    update();
    m.addEventListener("change", update);
    return () => m.removeEventListener("change", update);
  }, []);
  return compact;
}

type Row = { rank: number; username: string; avatar: number; level: number; attempts: number; points: number };
type Data = { updatedAt: string; round?: number; day?: string; ended?: boolean; serverNow?: number; nextResetAt?: string; totalPlayers?: number; rows: Row[]; me: Row | null };

const TOP = 100; // players listed
const VISIBLE_ROWS = 10; // rows visible before scrolling
const ROW_H = 42.6; // Figma row height

// highlight used by the "Your position" area
const YOU_BORDER = "2px solid #99804a";
const YOU_BG = "linear-gradient(90deg, rgba(153,128,74,0.16), rgba(153,128,74,0.03))";

const U = (n: number) => `calc(var(--u) * ${n})`;
const fmt = (n: number) => n.toLocaleString("en-US");
const pad2 = (n: number) => String(n).padStart(2, "0");
const ordinal = (n: number) => {
  const v = n % 100;
  return n + (["th", "st", "nd", "rd"][(v - 20) % 10] || ["th", "st", "nd", "rd"][v] || "th");
};
/** "2026-12-06" -> "Dec 6, 2026" (the day is already in USA reset time, so no time-zone shift here) */
const fmtDay = (key?: string) => {
  if (!key) return site.leaderboardPeriod;
  const [y, m, d] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
};

// rank | player | level | attempt | points   (Figma column positions)
const COLS = "192fr 295fr 221fr 134fr 140fr";
// compact (phone / small tab): fixed small columns, the player column takes the rest, no sideways scroll
const COLS_COMPACT = "32px minmax(0,1fr) 36px 54px 50px";

function Avatar({ index, size = 22 }: { index: number; size?: number }) {
  return (
    <span className="relative block shrink-0 overflow-hidden rounded-full" style={{ width: U(size), height: U(size) }}>
      <Image src={assets.avatar(index)} alt="" fill sizes="64px" className="object-cover" />
    </span>
  );
}

const CROWN_IMG = ["/images/first.png", "/images/second.png", "/images/third.png"]; // gold, silver, bronze
function Crown({ place }: { place: number }) {
  return <img src={CROWN_IMG[place - 1]} alt="" draggable={false} className="block shrink-0 object-contain" style={{ width: U(15), height: U(15) }} />;
}

function LiveChip() {
  return (
    <span
      className="inline-flex items-center border-l border-[#47a847] bg-[#47a847]/[0.12] text-[#47a847]"
      style={{ height: U(21), gap: U(5), paddingInline: U(10), fontSize: U(13) }}
    >
      <span aria-hidden className="rounded-full bg-[#47a847]" style={{ width: U(4), height: U(4) }} />
      Live
    </span>
  );
}

/** Ticks every second until the daily round ends (uses the server clock, so a wrong phone clock can't skew it). */
function SessionCountdown({ endAt, serverNow, onEnd }: { endAt: string; serverNow?: number; onEnd: () => void }) {
  const [skew] = useState(() => (serverNow ? serverNow - Date.now() : 0));
  const end = new Date(endAt).getTime();
  const left = () => Math.max(0, end - (Date.now() + skew));
  const [ms, setMs] = useState(left);
  useEffect(() => {
    const t = setInterval(() => {
      const v = left();
      setMs(v);
      if (v <= 0) {
        clearInterval(t);
        onEnd();
      }
    }, 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [end]);
  const sec = Math.floor(ms / 1000);
  return (
    <span className="tabular-nums text-white/50" style={{ fontSize: U(12) }}>
      Session ends in {pad2(Math.floor(sec / 3600))}:{pad2(Math.floor((sec % 3600) / 60))}:{pad2(sec % 60)}
    </span>
  );
}

function TableRow({ r, you, compact }: { r: Row; you?: boolean; compact?: boolean }) {
  return (
    <li
      className="grid items-center"
      style={{
        gridTemplateColumns: compact ? COLS_COMPACT : COLS,
        height: U(you ? 44 : ROW_H),
        fontSize: U(13),
        paddingLeft: compact ? (you ? 10 : 12) : U(you ? 16 : 18),
        paddingRight: compact ? 12 : U(19),
        borderLeft: you ? YOU_BORDER : undefined,
        background: you ? YOU_BG : undefined,
        borderBottom: you ? undefined : "0.7px solid rgba(255,255,255,0.08)",
      }}
    >
      <span className="text-white/50" style={{ fontSize: U(12) }}>
        {pad2(r.rank)}
      </span>
      <span className="flex min-w-0 items-center text-white">
        <span className="flex shrink-0 items-center" style={{ width: U(compact ? 20 : 28) }}>
          {!you && r.rank <= 3 && <Crown place={r.rank} />}
        </span>
        <Avatar index={r.avatar} />
        <span className="truncate" style={{ marginLeft: U(compact ? 6 : 8) }}>
          {r.username}
        </span>
      </span>
      <span className="text-[#47b847]">{r.level}</span>
      <span className="text-white">{r.attempts}</span>
      <span className="text-right text-white">{fmt(r.points)}</span>
    </li>
  );
}

/** Shown in place of the player's own row when nobody is signed in. */
function JoinNotice({ compact }: { compact?: boolean }) {
  return (
    <p
      className="flex items-center text-[#962925]"
      style={{
        minHeight: U(44),
        fontSize: U(11),
        lineHeight: 1.4,
        padding: compact ? "10px 12px 10px 10px" : `${U(8)} ${U(19)} ${U(8)} ${U(16)}`,
        borderLeft: YOU_BORDER,
        background: YOU_BG,
      }}
    >
      To appear on the leaderboard, you&apos;ll need to join the waitlist, sign up, and play PerpRun.
    </p>
  );
}

export default function LeaderboardView() {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState(false);
  const compact = useIsCompact();

  const load = () =>
    fetch("/api/leaderboard", { credentials: "include", cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setData)
      .catch(() => setError(true));

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (error) return <p className="py-10 text-center text-[#777]">Could not load the leaderboard. Refresh to try again.</p>;
  if (!data) return <div className="animate-pulse border-[0.7px] border-white/[0.13] bg-white/[0.03]" style={{ height: U(611) }} />;

  const rows = data.rows.slice(0, TOP);
  const podium = rows.slice(0, 3);
  const total = data.totalPlayers ?? data.rows.length;

  // podium name positions (Figma): 1st centre, 2nd left, 3rd right
  const POS: Record<number, { x: number; y: number }> = { 1: { x: 0, y: 40 }, 2: { x: -180, y: 85 }, 3: { x: 181, y: 85 } };

  return (
    <section
      className="relative flex flex-col overflow-hidden border-[0.7px] border-white/[0.13] bg-[#131313]"
      style={compact ? ({ ["--u" as string]: "1px" } as React.CSSProperties) : undefined}
    >
      {/* header + podium (Figma: 237 tall) */}
      <div className="relative shrink-0 overflow-hidden" style={compact ? undefined : { height: U(237) }}>
        {/* top glow: clipped to this hero box so it never reaches the table / "Your position" area below */}
        <div aria-hidden className="pointer-events-none absolute left-1/2 -translate-x-1/2" style={{ top: U(-70), height: U(190), width: U(900) }}>
          <div className="absolute inset-[-121.45%_-40.02%]">
            <img src={assets.leaderboardGlow} alt="" className="block h-full w-full max-w-none" />
          </div>
        </div>

        <div className="flex items-start justify-between" style={{ padding: compact ? "16px 14px 0" : `${U(17)} ${U(18)} 0` }}>
          <div>
            <h2 className="flex items-baseline font-normal text-white" style={{ fontSize: U(14), gap: U(5) }}>
              Leaderboard
              <span className="text-white/50" style={{ fontSize: U(8.5) }}>
                Updates every 24 hours.
              </span>
            </h2>
            <p className="text-white/50" style={{ fontSize: U(12), marginTop: U(3) }}>
              Daily round · {fmtDay(data.day)}
            </p>
            <span
              className="mt-[10px] inline-flex items-center border-l-2 border-[#99804a]/30 bg-[#99804a]/20 text-white"
              style={{ height: U(23), gap: U(6), paddingInline: U(6), fontSize: U(11), marginTop: U(11) }}
            >
              <img src={assets.leaderProf} alt="" draggable={false} className="block shrink-0 object-contain" style={{ width: U(18), height: U(18) }} />
              Total Players: {fmt(total)}
            </span>
          </div>
          <div className="flex flex-col items-end" style={{ gap: U(7) }}>
            <LiveChip />
            <span className="text-white/50" style={{ fontSize: U(12) }}>
              {data.ended ? "Giveaway ended" : `${ordinal(data.round ?? 1)} Round active`}
            </span>
            {!data.ended && data.nextResetAt && (
              <SessionCountdown key={data.nextResetAt} endAt={data.nextResetAt} serverNow={data.serverNow} onEnd={load} />
            )}
          </div>
        </div>

        {compact ? (
          /* compact podium: image keeps its ratio and shrinks with the screen; names follow it in % */
          <div className="relative mx-auto" style={{ width: "min(566px, calc(100% - 20px))", marginTop: 34, marginBottom: 14 }}>
            <Image src={assets.podium} alt="" width={566} height={153} priority className="block h-auto w-full" />
            {podium.map((p) => (
              <div
                key={p.rank}
                className="absolute -translate-x-1/2 -translate-y-1/2"
                style={{
                  left: `${50 + (POS[p.rank].x / 566) * 100}%`,
                  top: p.rank === 1 ? -21 : `${(18 / 153) * 100}%`,
                  maxWidth: p.rank === 1 ? "60%" : "34%",
                }}
              >
                <p className="flex items-center text-white" style={{ gap: 5, fontSize: 12 }}>
                  <Avatar index={p.avatar} size={20} />
                  <span className="min-w-0 truncate">
                    <span className="sr-only">#{p.rank} </span>
                    {p.username}
                  </span>
                </p>
              </div>
            ))}
          </div>
        ) : (
          <>
        <Image
            src={assets.podium}
            alt=""
            width={566}
            height={153}
            priority
            className="absolute left-1/2 -translate-x-1/2 object-fill"
            style={{ bottom: U(17), width: U(566), height: U(153), maxWidth: "none" }}
          />

          {podium.map((p) => (
            <div
              key={p.rank}
              className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2"
              style={{ top: U(POS[p.rank].y), marginLeft: U(POS[p.rank].x) }}
            >
              <p className="flex items-center whitespace-nowrap text-white" style={{ gap: U(6), fontSize: U(13) }}>
                <Avatar index={p.avatar} size={26} />
                <span>
                  <span className="sr-only">#{p.rank} </span>
                  {p.username}
                </span>
              </p>
            </div>
          ))}
          </>
        )}
      </div>

      {/* table: sideways scroll on phones; rows scroll vertically (10 visible) */}
      <div className="relative z-10 overflow-x-auto bg-[#181818] [scrollbar-width:thin]">
        <div style={compact ? undefined : { minWidth: 640 }}>
          <div
            className="overflow-y-auto [scrollbar-color:rgba(255,255,255,0.25)_transparent] [scrollbar-width:thin]"
            style={{ maxHeight: `calc(${U(37)} + ${U(ROW_H * VISIBLE_ROWS)})` }}
          >
            {/* sticky header */}
            <div
              className="sticky top-0 z-10 grid items-center bg-[#111111] text-white/30"
              style={{
                gridTemplateColumns: compact ? COLS_COMPACT : COLS,
                height: U(37),
                fontSize: U(11),
                paddingInline: compact ? "12px 12px" : `${U(18)} ${U(19)}`,
              }}
            >
              <span>Rank</span>
              <span>Player</span>
              <span>Level</span>
              <span>Attempt</span>
              <span className="text-right">Points</span>
            </div>

            {rows.length === 0 && <p className="py-10 text-center text-[13px] text-white/50">No scores yet. Be the first on the board.</p>}

            <ol>
              {rows.map((r) => (
                <TableRow key={r.rank} r={r} compact={compact} />
              ))}
            </ol>
          </div>

          {/* Your position: always visible. Signed out (no "me") shows how to get on the board. */}
          <p className="text-white/30" style={{ fontSize: U(12), padding: compact ? "12px 14px 11px" : `${U(12)} ${U(18)} ${U(11)}` }}>
            Your position
          </p>
          {data.me ? (
            <ol>
              <TableRow r={data.me} you compact={compact} />
            </ol>
          ) : (
            <JoinNotice compact={compact} />
          )}
        </div>
      </div>
    </section>
  );
}