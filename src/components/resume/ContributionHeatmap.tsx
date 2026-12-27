"use client";

import { useMemo, useRef, useState, type KeyboardEvent } from "react";
import type { ContributionCalendar, ContributionDay } from "@/lib/github";
import styles from "./Activity.module.css";

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const longDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

const describe = (d: ContributionDay) =>
  `${d.count === 0 ? "No contributions" : `${d.count} contribution${d.count === 1 ? "" : "s"}`} on ${longDate(d.date)}`;

/**
 * GitHub's contribution calendar as a grid: one row per weekday, one column
 * per week. It's a single tab stop; arrow keys move between days and the
 * tooltip (also shown on hover) gives the exact count and date.
 */
export function ContributionHeatmap({ calendar }: { calendar: ContributionCalendar }) {
  // rows[weekday][week]
  const { rows, monthLabels, columns } = useMemo(() => {
    const columns = calendar.weeks.length;
    const rows: (ContributionDay | null)[][] = Array.from({ length: 7 }, () => Array(columns).fill(null));
    const monthLabels: { col: number; label: string }[] = [];
    let lastMonth = "";
    calendar.weeks.forEach((week, col) => {
      for (const day of week) rows[new Date(`${day.date}T00:00:00Z`).getUTCDay()][col] = day;
      const first = week[0];
      const month = first?.date.slice(0, 7);
      if (month && month !== lastMonth) {
        // Only label a month once its first full week starts, so labels don't collide.
        if (col === 0 || Number(first.date.slice(8, 10)) <= 7) {
          monthLabels.push({
            col,
            label: new Date(`${first.date}T00:00:00Z`).toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" }),
          });
        }
        lastMonth = month;
      }
    });
    // A partial month at the very start would print on top of the next label.
    const spaced = monthLabels.filter((m, i) => !monthLabels[i + 1] || monthLabels[i + 1].col - m.col >= 3);
    return { rows, monthLabels: spaced, columns };
  }, [calendar]);

  // Start keyboard focus on the most recent day.
  const [focus, setFocus] = useState(() => {
    for (let c = columns - 1; c >= 0; c--) for (let r = 6; r >= 0; r--) if (rows[r][c]) return { r, c };
    return { r: 0, c: 0 };
  });
  const [tip, setTip] = useState<{ r: number; c: number } | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const move = (r: number, c: number) => {
    // Skip the empty slots before the first day and after today.
    const nr = Math.max(0, Math.min(6, r));
    let nc = Math.max(0, Math.min(columns - 1, c));
    if (!rows[nr][nc]) {
      const step = c >= focus.c ? -1 : 1;
      while (nc >= 0 && nc < columns && !rows[nr][nc]) nc += step;
      if (nc < 0 || nc >= columns) return;
    }
    setFocus({ r: nr, c: nc });
    setTip({ r: nr, c: nc });
    gridRef.current?.querySelector<HTMLElement>(`[data-cell="${nr}-${nc}"]`)?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const { r, c } = focus;
    const keys: Record<string, () => void> = {
      ArrowRight: () => move(r, c + 1),
      ArrowLeft: () => move(r, c - 1),
      ArrowDown: () => move(r + 1, c),
      ArrowUp: () => move(r - 1, c),
      Home: () => move(r, 0),
      End: () => move(r, columns - 1),
      Escape: () => setTip(null),
    };
    const action = keys[event.key];
    if (!action) return;
    event.preventDefault();
    action();
  };

  const tipDay = tip ? rows[tip.r][tip.c] : null;

  return (
    <div className={styles.heatmapWrap}>
      <div className={styles.months} aria-hidden="true" style={{ "--cols": columns } as React.CSSProperties}>
        {monthLabels.map((m) => (
          <span key={`${m.col}-${m.label}`} style={{ gridColumn: `${m.col + 1} / span 4` }}>
            {m.label}
          </span>
        ))}
      </div>
      <div className={styles.heatmapBody}>
        <div className={styles.weekdays} aria-hidden="true">
          <span />
          <span>Mon</span>
          <span />
          <span>Wed</span>
          <span />
          <span>Fri</span>
          <span />
        </div>
        <div
          ref={gridRef}
          role="grid"
          aria-label={`Contribution calendar, ${calendar.total} contributions. Use the arrow keys to move between days.`}
          className={styles.heatmap}
          style={{ "--cols": columns } as React.CSSProperties}
          onKeyDown={onKeyDown}
          onMouseLeave={() => setTip(null)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setTip(null);
          }}
        >
          {rows.map((row, r) => (
            <div role="row" key={r} className={styles.heatRow} aria-label={DAY_NAMES[r]}>
              {row.map((day, c) =>
                day ? (
                  <div
                    key={c}
                    role="gridcell"
                    data-cell={`${r}-${c}`}
                    data-level={day.level}
                    className={styles.cell}
                    style={{ "--w": c } as React.CSSProperties}
                    tabIndex={focus.r === r && focus.c === c ? 0 : -1}
                    aria-label={describe(day)}
                    aria-selected={tip?.r === r && tip?.c === c}
                    onFocus={() => {
                      setFocus({ r, c });
                      setTip({ r, c });
                    }}
                    onMouseEnter={() => setTip({ r, c })}
                  />
                ) : (
                  <div key={c} role="gridcell" className={styles.cellEmpty} aria-hidden="true" />
                ),
              )}
            </div>
          ))}
          {tipDay && tip && (
            <div
              className={styles.tooltip}
              aria-hidden="true"
              style={
                {
                  "--x": (tip.c + 0.5) / columns,
                  "--y": tip.r,
                } as React.CSSProperties
              }
              data-edge={tip.c < 6 ? "start" : tip.c > columns - 7 ? "end" : undefined}
            >
              <strong>{tipDay.count === 0 ? "No contributions" : `${tipDay.count} contribution${tipDay.count === 1 ? "" : "s"}`}</strong>
              <span>{longDate(tipDay.date)}</span>
            </div>
          )}
        </div>
      </div>
      <div className={styles.legend} aria-hidden="true">
        <span>Less</span>
        {[0, 1, 2, 3, 4].map((l) => (
          <span key={l} className={styles.cell} data-level={l} />
        ))}
        <span>More</span>
      </div>
    </div>
  );
}
