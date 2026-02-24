// src/features/shadowClone/components/SideStatus.tsx
import React from "react";
import type { SideStateProps } from "../types";


// function formatTime(ts: number) {
//     //"HH:MM:SS" 
//     const d = new Date(ts);
//     const hh = String(d.getHours()).padStart(2, "0");
//     const mm = String(d.getMinutes()).padStart(2, "0");
//     const ss = String(d.getSeconds()).padStart(2, "0");
//     return `${hh}:${mm}:${ss}`;
// }

// function levelBadgeClass(level: LogItem["level"]) {
//     switch (level) {
//         case "error":
//             return "border-red-400/30 bg-red-500/10 text-red-200";
//         case "warn":
//             return "border-yellow-400/30 bg-yellow-500/10 text-yellow-200";
//         case "info":
//             return "border-sky-400/30 bg-sky-500/10 text-sky-200";
//         case "debug":
//         default:
//             return "border-white/10 bg-white/5 text-white/70";
//     }
// }

/**
 * SideStatus: 표시 전용 컴포넌트
 */
// export default function SideStatus({
//     title = "Side Status",
//     summary,
//     metrics = [],
//     logs = [],
//     className,
// }: SideStatusProps) {
//     return (
//         <aside
//             className={[
//                 "h-full min-h-0", // 내부 스크롤을 위해 필수(중요)
//                 "rounded-2xl border border-white/10 bg-white/5 backdrop-blur",
//                 "p-4",
//                 className ?? "",
//             ].join(" ")}
//         >
//             {/* 1) 헤더 */}
//             <header className="flex items-start justify-between gap-3">
//                 <div className="min-w-0">
//                     <h2 className="text-base font-semibold text-white/90">{title}</h2>
//                     <p className="mt-1 text-xs text-white/55">
//                         Debug / Metrics / Logs
//                     </p>
//                 </div>

//                 {/* 분신술 ON/OFF 배지 */}
//                 <div
//                     className={[
//                         "shrink-0 rounded-full border px-2 py-1 text-[11px] font-semibold",
//                         summary.isCloneOn
//                             ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-200"
//                             : "border-white/10 bg-white/5 text-white/70",
//                     ].join(" ")}
//                 >
//                     {summary.isCloneOn ? "CLONE ON" : "CLONE OFF"}
//                 </div>
//             </header>

//             {/* 2) 바디(스크롤 구조) */}
//             <div className="mt-4 flex h-[calc(100%-56px)] min-h-0 flex-col gap-3">
//                 {/* 섹션: Summary */}
//                 <section className="rounded-xl border border-white/10 bg-black/20">
//                     <div className="border-b border-white/10 px-3 py-2">
//                         <h3 className="text-sm font-semibold text-white/80">Summary</h3>
//                     </div>

//                     {/* key-value 표시: 왼쪽 라벨 / 오른쪽 값 */}
//                     <div className="px-3 py-2">
//                         <div className="grid grid-cols-[auto,1fr] gap-x-3 gap-y-2">
//                             <div className="text-xs text-white/55">Hands</div>
//                             <div className="truncate text-xs font-semibold text-white/85">
//                                 {summary.handsDetected}
//                             </div>

//                             <div className="text-xs text-white/55">Canvas</div>
//                             <div className="truncate text-xs font-semibold text-white/85">
//                                 {summary.canvasW} x {summary.canvasH}
//                             </div>

//                             <div className="text-xs text-white/55">Crossed</div>
//                             <div className="truncate text-xs font-semibold text-white/85">
//                                 {summary.crossed ? "true" : "false"}
//                             </div>

//                             <div className="text-xs text-white/55">IndexDist(px)</div>
//                             <div className="truncate text-xs font-semibold text-white/85">
//                                 {summary.indexTipClose.toFixed(2)}
//                             </div>
//                         </div>
//                     </div>
//                 </section>

//                 {/* 섹션: Metrics(확장용) */}
//                 <section className="rounded-xl border border-white/10 bg-black/20">
//                     <div className="border-b border-white/10 px-3 py-2">
//                         <h3 className="text-sm font-semibold text-white/80">Metrics</h3>
//                     </div>

//                     <div className="px-3 py-2">
//                         {metrics.length === 0 ? (
//                             // ✅ 영역 유지: 데이터가 없어도 빈 상태 UI를 유지(너가 원했던 요구)
//                             <div className="text-xs text-white/45">
//                                 (no metrics)
//                             </div>
//                         ) : (
//                             <div className="grid grid-cols-[auto,1fr] gap-x-3 gap-y-2">
//                                 {metrics.map((m, i) => (
//                                     <React.Fragment key={`${m.label}-${i}`}>
//                                         <div className="text-xs text-white/55">{m.label}</div>
//                                         <div className="min-w-0">
//                                             <div className="truncate text-xs font-semibold text-white/85">
//                                                 {m.value}
//                                             </div>
//                                             {m.hint ? (
//                                                 <div className="mt-0.5 text-[11px] text-white/45">
//                                                     {m.hint}
//                                                 </div>
//                                             ) : null}
//                                         </div>
//                                     </React.Fragment>
//                                 ))}
//                             </div>
//                         )}
//                     </div>
//                 </section>

//                 {/* 섹션: Logs(스크롤 영역) */}
//                 <section className="min-h-0 rounded-xl border border-white/10 bg-black/20">
//                     <div className="border-b border-white/10 px-3 py-2">
//                         <h3 className="text-sm font-semibold text-white/80">Logs</h3>
//                     </div>

//                     {/* ✅ min-h-0 + overflow-auto: 패널 하단에서 로그가 스크롤되게 */}
//                     <div className="min-h-0 max-h-72 overflow-auto px-3 py-2">
//                         {logs.length === 0 ? (
//                             <div className="text-xs text-white/45">(no logs)</div>
//                         ) : (
//                             <ul className="space-y-2">
//                                 {logs.map((log) => (
//                                     <li
//                                         key={log.id}
//                                         className="rounded-lg border border-white/10 bg-white/5 p-2"
//                                     >
//                                         <div className="flex items-center gap-2">
//                                             <span
//                                                 className={[
//                                                     "rounded-full border px-2 py-0.5 text-[10px] font-semibold",
//                                                     levelBadgeClass(log.level),
//                                                 ].join(" ")}
//                                             >
//                                                 {log.level.toUpperCase()}
//                                             </span>

//                                             <span className="text-[11px] text-white/50">
//                                                 {formatTime(log.ts)}
//                                             </span>

//                                             {log.category ? (
//                                                 <span className="text-[11px] text-white/50">
//                                                     • {log.category}
//                                                 </span>
//                                             ) : null}
//                                         </div>

//                                         <div className="mt-1 text-xs text-white/80">
//                                             {log.message}
//                                         </div>
//                                     </li>
//                                 ))}
//                             </ul>
//                         )}
//                     </div>
//                 </section>
//             </div>
//         </aside>
//     );
// }

type Props = {
    statusProps: SideStateProps;
};

export default function SideStatus({ statusProps }: Props) {
    const v = statusProps.video;
    const c = statusProps.canvas;

    return (
        <div className="w-full h-full p-4 text-white">
            <div className="font-bold text-lg">Status</div>

            <div className="mt-3 space-y-1 text-sm">
                <div>message: {statusProps.message}</div>

                <div className="mt-4 font-semibold">Video</div>

                <div>readyState: {v ? v.readyState : "—"}</div>
                <div>paused: {v ? String(v.paused) : "—"}</div>
                <div>ended: {v ? String(v.ended) : "—"}</div>
                <div>videoSize: {v ? `${v.videoW} x ${v.videoH}` : "—"}</div>
                <div>client: {v ? `${v.clientW} x ${v.clientH}` : "—"}</div>
                <div>time: {v ? v.currentTime.toFixed(2) : "—"}</div>
                <div>fps: {v?.fps ?? "—"}</div>
                <div>facingMode: {v?.facingMode ?? "—"}</div>

                <div className="mt-4 font-semibold">Canvas</div>
                <div>canvasSize: {v ? `${c?.canvasW} x ${c?.canvasH}` : "—"}</div>
            </div>
        </div>
    );
}