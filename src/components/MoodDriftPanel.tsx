import {
  MOOD_AXES,
  MOOD_AXIS_META,
  computeMoodDriftReport,
} from '../services/diaryAnalytics';
import type {MovieBook} from '../types';

interface MoodDriftPanelProps {
  books: MovieBook[];
}

export function MoodDriftPanel({books}: MoodDriftPanelProps) {
  if (books.length === 0) return null;

  const report = computeMoodDriftReport(books);
  const {timeline, seasons, watchTimes, directorStreaks, overallWeights} = report;

  // Build crisp inline SVG rolling average vs actual rating chart
  const chartW = 640;
  const chartH = 156;
  const padX = 28;
  const padY = 20;
  const innerW = chartW - padX * 2;
  const innerH = chartH - padY * 2;

  const xFor = (idx: number) =>
    timeline.length <= 1
      ? chartW / 2
      : padX + (idx / (timeline.length - 1)) * innerW;
  const yFor = (rating: number) =>
    padY + ((5 - Math.max(0.5, Math.min(5, rating))) / 4.5) * innerH;

  const ratingPath = timeline
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xFor(i).toFixed(1)} ${yFor(pt.rating).toFixed(1)}`)
    .join(' ');
  const rollingPath = timeline
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xFor(i).toFixed(1)} ${yFor(pt.rollingAvg).toFixed(1)}`)
    .join(' ');

  return (
    <section className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h2 className="book-font-fraunces text-2xl font-semibold text-[#2F2520]">
            Mood Drift Over Time
          </h2>
          <p className="text-xs text-[#6B5B53] mt-0.5">
            Rolling 3-film rating average, watch-to-watch shifts, seasonal mood balance, and director streaks.
          </p>
        </div>
        <div className="flex items-center gap-4 text-[11px] text-[#6B5B53]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-[#C98A8B] inline-block" aria-hidden="true" />
            Rating
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-[#4B664D] inline-block" aria-hidden="true" />
            3-film rolling avg
          </span>
        </div>
      </div>

      {/* Sticker-derived Overall Mood Weights */}
      <div className="rounded-2xl bg-[#FFFDF9] border border-[#E2D6C7] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-sm font-semibold text-[#2F2520]">
            Sticker &amp; Tone Mood Balance
          </h3>
          <span className="text-xs text-[#6B5B53]">
            Weighted from placed stickers, ink colors, and mood tags
          </span>
        </div>

        <div className="h-3 rounded-full overflow-hidden flex bg-[#F2EAE0]" role="img" aria-label="Mood weight distribution">
          {MOOD_AXES.map((axis) => (
            <div
              key={axis}
              style={{
                width: `${Math.max(0, overallWeights[axis] * 100)}%`,
                backgroundColor: MOOD_AXIS_META[axis].color,
              }}
              title={`${MOOD_AXIS_META[axis].label}: ${Math.round(overallWeights[axis] * 100)}%`}
            />
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
          {MOOD_AXES.map((axis) => (
            <div key={axis} className="space-y-0.5">
              <div className="flex items-center gap-1.5 text-xs text-[#6B5B53]">
                <span
                  className="w-2.5 h-2.5 rounded-sm shrink-0"
                  style={{backgroundColor: MOOD_AXIS_META[axis].color}}
                  aria-hidden="true"
                />
                <span>{MOOD_AXIS_META[axis].label}</span>
              </div>
              <p className="book-font-fraunces text-xl font-semibold text-[#2F2520] tabular-nums">
                {Math.round(overallWeights[axis] * 100)}%
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Rolling Average Trendline */}
      {timeline.length >= 2 && (
        <div className="rounded-2xl bg-[#FFFDF9] border border-[#E2D6C7] p-5 sm:p-6 space-y-4">
          <h3 className="text-sm font-semibold text-[#2F2520]">
            Rating &amp; Rolling Average Timeline
          </h3>

          <div className="w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${chartW} ${chartH}`}
              className="w-full min-w-[320px] h-auto"
              role="img"
              aria-label="Chronological rating and 3-film rolling average chart"
            >
              {[5, 4, 3, 2, 1].map((tick) => {
                const y = yFor(tick);
                return (
                  <g key={tick}>
                    <line
                      x1={padX}
                      x2={chartW - padX}
                      y1={y}
                      y2={y}
                      stroke="#E2D6C7"
                      strokeWidth="1"
                      strokeDasharray={tick === 5 ? '' : '3 4'}
                    />
                    <text
                      x={padX - 8}
                      y={y + 3}
                      textAnchor="end"
                      fontSize="10"
                      fill="#8E7D73"
                    >
                      {tick}
                    </text>
                  </g>
                );
              })}

              <path
                d={ratingPath}
                fill="none"
                stroke="#C98A8B"
                strokeWidth="2"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <path
                d={rollingPath}
                fill="none"
                stroke="#4B664D"
                strokeWidth="2.5"
                strokeLinejoin="round"
                strokeLinecap="round"
              />

              {timeline.map((pt, i) => (
                <circle
                  key={pt.bookId}
                  cx={xFor(i)}
                  cy={yFor(pt.rating)}
                  r="4"
                  fill={MOOD_AXIS_META[pt.dominantMood].color}
                  stroke="#FFFDF9"
                  strokeWidth="1.5"
                >
                  <title>
                    {pt.title} ({pt.watchedDate || 'Undated'}): {pt.rating.toFixed(1)}★ · rolling avg {pt.rollingAvg.toFixed(2)}★
                  </title>
                </circle>
              ))}
            </svg>
          </div>

          <div className="divide-y divide-[#E2D6C7]/70 text-xs">
            {timeline.slice(-6).reverse().map((pt) => (
              <div
                key={pt.bookId}
                className="py-2 flex flex-wrap items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <span className="font-medium text-[#2F2520]">{pt.title}</span>
                  <span className="text-[#6B5B53] ml-2">
                    {pt.season} · {pt.watchTime === 'late-night' ? 'Late night' : pt.watchTime}
                  </span>
                </div>
                <div className="flex items-center gap-3 tabular-nums text-[#6B5B53] shrink-0">
                  <span>{pt.rating.toFixed(1)}★</span>
                  <span>avg {pt.rollingAvg.toFixed(2)}</span>
                  <span
                    className={
                      pt.lagDelta === null || pt.lagDelta === 0
                        ? 'text-[#8E7D73]'
                        : pt.lagDelta > 0
                          ? 'text-[#4B664D] font-medium'
                          : 'text-[#9A4E50] font-medium'
                    }
                  >
                    {pt.lagDelta === null
                      ? 'Start'
                      : pt.lagDelta === 0
                        ? 'Steady'
                        : `${pt.lagDelta > 0 ? '+' : ''}${pt.lagDelta.toFixed(1)}`}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bottom 2-column grid: Seasonal Drift & Late-Night / Director Streaks */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-[#FFFDF9] border border-[#E2D6C7] p-5 space-y-3">
          <h3 className="text-sm font-semibold text-[#2F2520]">Seasonal Taste Shift</h3>
          {seasons.length === 0 ? (
            <p className="text-xs text-[#6B5B53]">Add watch dates to see seasonal shifts.</p>
          ) : (
            <div className="divide-y divide-[#E2D6C7]/70 text-xs">
              {seasons.map((s) => (
                <div key={s.season} className="py-2.5 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-medium text-[#2F2520]">{s.season}</p>
                    <p className="text-[#6B5B53]">
                      Leans {MOOD_AXIS_META[s.dominantMood].label.toLowerCase()} · {s.count} {s.count === 1 ? 'film' : 'films'}
                    </p>
                  </div>
                  <span className="book-font-fraunces text-lg font-semibold text-[#2F2520] tabular-nums">
                    {s.avgRating.toFixed(1)}★
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl bg-[#FFFDF9] border border-[#E2D6C7] p-5 space-y-4">
          <div className="space-y-2.5">
            <h3 className="text-sm font-semibold text-[#2F2520]">Late-Night vs Daytime</h3>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="py-2 border-t border-[#E2D6C7]/80">
                <p className="text-[#6B5B53]">Late night ({watchTimes.lateNightCount})</p>
                <p className="book-font-fraunces text-xl font-semibold text-[#2F2520] tabular-nums mt-0.5">
                  {watchTimes.lateNightCount > 0 ? `${watchTimes.lateNightAvg.toFixed(1)}★` : '—'}
                </p>
                {watchTimes.lateNightCount > 0 && (
                  <p className="text-[#6B5B53] mt-0.5">
                    {MOOD_AXIS_META[watchTimes.lateNightMood].label}
                  </p>
                )}
              </div>
              <div className="py-2 border-t border-[#E2D6C7]/80">
                <p className="text-[#6B5B53]">Day &amp; evening ({watchTimes.earlierCount})</p>
                <p className="book-font-fraunces text-xl font-semibold text-[#2F2520] tabular-nums mt-0.5">
                  {watchTimes.earlierCount > 0 ? `${watchTimes.earlierAvg.toFixed(1)}★` : '—'}
                </p>
                {watchTimes.earlierCount > 0 && (
                  <p className="text-[#6B5B53] mt-0.5">
                    {MOOD_AXIS_META[watchTimes.earlierMood].label}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-[#E2D6C7]/80">
            <h3 className="text-sm font-semibold text-[#2F2520]">Director Streaks</h3>
            {directorStreaks.length === 0 ? (
              <p className="text-xs text-[#6B5B53]">
                Add a director inside any book entry to track streaks.
              </p>
            ) : (
              <div className="divide-y divide-[#E2D6C7]/70 text-xs">
                {directorStreaks.map((d) => (
                  <div key={d.director} className="py-1.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="font-medium text-[#2F2520]">{d.director}</span>
                      <span className="text-[#6B5B53] ml-1.5 tabular-nums">
                        · {d.count} {d.count === 1 ? 'film' : 'films'}
                      </span>
                    </div>
                    <span className="tabular-nums text-[#2F2520] font-medium">
                      {d.avgRating.toFixed(1)}★
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
