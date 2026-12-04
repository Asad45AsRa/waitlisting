"use client";
/* eslint-disable @next/next/no-img-element */
// Path: src/components/LeaderboardView.tsx  (replace the old file)
// Figma match. Sizes use --u (1 Figma px). --u is set on the page (see leaderboard/page.tsx).
//  - Top 100 players are listed (ranks 01..100, top 3 get a crown).
//  - 10 rows are visible, the other 90 appear by scrolling inside the table.
//  - "Your position" is ALWAYS shown at the bottom with the logged-in player's real rank.

import { useEffect, useState } from "react";
import Image from "next/image";
import { assets, site } from "@/config/site";

type Row = { rank: number; username: string; avatar: number; level: number; attempts: number; points: number };
type Data = { updatedAt: string; totalPlayers?: number; rows: Row[]; me: Row | null };

const TOP = 100; // players listed
const VISIBLE_ROWS = 10; // rows visible before scrolling
const ROW_H = 42.6; // Figma row height

const U = (n: number) => `calc(var(--u) * ${n})`;
const fmt = (n: number) => n.toLocaleString("en-US");
const pad2 = (n: number) => String(n).padStart(2, "0");

// rank | player | level | attempt | points   (Figma column positions)
const COLS = "192fr 295fr 221fr 134fr 140fr";

function Avatar({ index, size = 22 }: { index: number; size?: number }) {
  return (
    <span className="relative block shrink-0 overflow-hidden rounded-full" style={{ width: U(size), height: U(size) }}>
      <Image src={assets.avatar(index)} alt="" fill sizes="64px" className="object-cover" />
    </span>
  );
}

const CROWN = ["#d9ab4b", "#8d8d8d", "#8a5a3a"]; // gold, silver, bronze
function Crown({ place }: { place: number }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden style={{ width: U(14), height: U(14) }}>
      <path
        fillRule="evenodd"
        fill={CROWN[place - 1]}
        d="M1 4.2l3.6 3.1L8 2.5l3.4 4.8L15 4.2l-1.2 8.3H2.2L1 4.2zM8 8.2a1.4 1.4 0 100 2.8 1.4 1.4 0 000-2.8z"
      />
    </svg>
  );
}

function LiveChip() {
  return (
    <span
      className="inline-flex items-center border-l border-[#47a847] bg-[#47a847]/[0.12] text-[#47a847]"
      style={{ height: U(21), gap: U(5), paddingInline: U(10), fontSize: U(12) }}
    >
      <span aria-hidden className="rounded-full bg-[#47a847]" style={{ width: U(4), height: U(4) }} />
      Live
    </span>
  );
}

function TableRow({ r, you }: { r: Row; you?: boolean }) {
  return (
    <li
      className="grid items-center"
      style={{
        gridTemplateColumns: COLS,
        height: U(you ? 44 : ROW_H),
        fontSize: U(13),
        paddingLeft: U(you ? 16 : 18),
        paddingRight: U(19),
        borderLeft: you ? "2px solid #99804a" : undefined,
        background: you ? "linear-gradient(90deg, rgba(153,128,74,0.16), rgba(153,128,74,0.03))" : undefined,
        borderBottom: you ? undefined : "0.7px solid rgba(255,255,255,0.08)",
      }}
    >
      <span className="text-white/50" style={{ fontSize: U(12) }}>
        {pad2(r.rank)}
      </span>
      <span className="flex min-w-0 items-center text-white">
        <span className="flex shrink-0 items-center" style={{ width: U(28) }}>
          {!you && r.rank <= 3 && <Crown place={r.rank} />}
        </span>
        <Avatar index={r.avatar} />
        <span className="truncate" style={{ marginLeft: U(8) }}>
          {r.username}
        </span>
      </span>
      <span className="text-[#47b847]">{r.level}</span>
      <span className="text-white">{r.attempts}</span>
      <span className="text-right text-white">{fmt(r.points)}</span>
    </li>
  );
}

export default function LeaderboardView() {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch("/api/leaderboard", { credentials: "include", cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setData)
      .catch(() => setError(true));
  }, []);

  if (error) return <p className="py-10 text-center text-[#777]">Could not load the leaderboard. Refresh to try again.</p>;
  if (!data) return <div className="animate-pulse border-[0.7px] border-white/[0.13] bg-white/[0.03]" style={{ height: U(611) }} />;

  const rows = data.rows.slice(0, TOP);
  const podium = rows.slice(0, 3);
  const total = data.totalPlayers ?? data.rows.length;

  // podium name positions (Figma): 1st centre, 2nd left, 3rd right
  const POS: Record<number, { x: number; y: number }> = { 1: { x: 0, y: 46 }, 2: { x: -180, y: 85 }, 3: { x: 181, y: 85 } };

  return (
    <section className="relative flex flex-col overflow-hidden border-[0.7px] border-white/[0.13] bg-[#131313]">
      {/* top glow */}
      <div aria-hidden className="pointer-events-none absolute left-1/2 -translate-x-1/2" style={{ top: U(-70), height: U(190), width: U(900) }}>
        <div className="absolute inset-[-121.45%_-40.02%]">
          <img src={assets.leaderboardGlow} alt="" className="block h-full w-full max-w-none" />
        </div>
      </div>

      {/* header + podium (Figma: 237 tall) */}
      <div className="relative shrink-0" style={{ height: U(237) }}>
        <div className="flex items-start justify-between" style={{ padding: `${U(17)} ${U(18)} 0` }}>
          <div>
            <h2 className="flex items-baseline font-normal text-white" style={{ fontSize: U(14), gap: U(5) }}>
              Leaderboard
              <span className="text-white/50" style={{ fontSize: U(8.5) }}>
                Updates every 24 hours.
              </span>
            </h2>
            <p className="text-white/50" style={{ fontSize: U(12), marginTop: U(3) }}>
              {site.leaderboardPeriod}
            </p>
            <span
              className="mt-[10px] inline-flex items-center border border-[#99804a]/30 bg-[#99804a]/20 text-white"
              style={{ height: U(23), gap: U(6), paddingInline: U(6), fontSize: U(11), marginTop: U(11) }}
            >
              <span className="flex items-center justify-center rounded-full bg-[#99804a]/80" style={{ width: U(13), height: U(13) }}>
                <svg viewBox="0 0 12 12" style={{ width: U(8), height: U(8) }} fill="#1a1408" aria-hidden>
                  <circle cx="6" cy="4.2" r="2.1" />
                  <path d="M1.8 10.4c.4-2 2.1-3.1 4.2-3.1s3.8 1.1 4.2 3.1z" />
                </svg>
              </span>
              Total Players: {fmt(total)}
            </span>
          </div>
          <LiveChip />
        </div>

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
              <Avatar index={p.avatar} />
              <span>
                <span className="sr-only">#{p.rank} </span>
                {p.username}
              </span>
            </p>
          </div>
        ))}
      </div>

      {/* table: sideways scroll on phones; rows scroll vertically (10 visible) */}
      <div className="overflow-x-auto bg-[#181818] [scrollbar-width:thin]">
        <div style={{ minWidth: 640 }}>
          <div
            className="overflow-y-auto [scrollbar-color:rgba(255,255,255,0.25)_transparent] [scrollbar-width:thin]"
            style={{ maxHeight: `calc(${U(37)} + ${U(ROW_H * VISIBLE_ROWS)})` }}
          >
            {/* sticky header */}
            <div
              className="sticky top-0 z-10 grid items-center bg-[#111111] text-white/30"
              style={{ gridTemplateColumns: COLS, height: U(37), fontSize: U(11), paddingInline: `${U(18)} ${U(19)}` }}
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
                <TableRow key={r.rank} r={r} />
              ))}
            </ol>
          </div>

          {/* Your position: always visible, whatever the rank is */}
          {data.me && (
            <>
              <p className="text-white/30" style={{ fontSize: U(12), padding: `${U(12)} ${U(18)} ${U(11)}` }}>
                Your position
              </p>
              <ol>
                <TableRow r={data.me} you />
              </ol>
            </>
          )}
        </div>
      </div>
    </section>
  );
}