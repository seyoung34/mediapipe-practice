// src/shadowClone/components/StatusPanel.tsx
import React from "react";
import type { StatusState } from "../core/types";
import { LANDMARK_NAMES } from "../core/config";

type Props = {
    status: StatusState;
};

function Badge({
    children,
    variant = "neutral",
}: {
    children: React.ReactNode;
    variant?: "neutral" | "good" | "bad";
}) {
    const base =
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1";
    const cls =
        variant === "good"
            ? "bg-emerald-500/10 text-emerald-200 ring-emerald-400/30"
            : variant === "bad"
                ? "bg-rose-500/10 text-rose-200 ring-rose-400/30"
                : "bg-slate-500/10 text-slate-200 ring-slate-400/30";

    return <span className={`${base} ${cls}`}>{children}</span>;
}

function KeyValueRow({
    label,
    value,
}: {
    label: string;
    value: React.ReactNode;
}) {
    return (
        <div className="flex items-center justify-between gap-3">
            <div className="text-slate-300">{label}</div>
            <div className="font-semibold text-slate-100">{value}</div>
        </div>
    );
}

export function StatusPanel({ status }: Props) {
    const renderLandmarkTable = (handIndex: number) => {
        const w = status.canvasW || 1;
        const h = status.canvasH || 1;

        const hand = status.lastLandmarks[handIndex];

        const rows = new Array(21).fill(0).map((_, i) => {
            const p = hand?.[i];
            const norm = p ? `${p.x.toFixed(3)}, ${p.y.toFixed(3)}` : "—";
            const px = p ? `${Math.round(p.x * w)}, ${Math.round(p.y * h)}` : "—";
            return { i, name: LANDMARK_NAMES[i] ?? `#${i}`, norm, px };
        });

        return (
            <section className="mt-4">
                <div className="mb-2 flex items-center justify-between">
                    <div className="text-sm font-bold text-slate-100">
                        손 {handIndex + 1}
                    </div>
                    <Badge variant={hand ? "good" : "neutral"}>
                        {hand ? "감지됨" : "감지 안 됨"}
                    </Badge>
                </div>

                <div className="overflow-hidden rounded-xl border border-white/10 bg-white/5">
                    <div className="max-h-80 overflow-auto">
                        <table className="w-full border-collapse text-xs">
                            <thead className="sticky top-0 z-10 bg-slate-900/80 backdrop-blur">
                                <tr className="text-left text-slate-200">
                                    <th className="w-14 px-3 py-2 font-semibold">Index</th>
                                    <th className="px-3 py-2 font-semibold">Name</th>
                                    <th className="px-3 py-2 font-semibold">Norm(x,y)</th>
                                    <th className="px-3 py-2 font-semibold">Px(x,y)</th>
                                </tr>
                            </thead>

                            <tbody className="text-slate-100">
                                {rows.map((r, idx) => (
                                    <tr
                                        key={r.i}
                                        className={`border-t border-white/10 ${idx % 2 === 0 ? "bg-white/[0.02]" : "bg-transparent"
                                            } hover:bg-white/[0.06]`}
                                    >
                                        <td className="px-3 py-2 tabular-nums text-slate-200">
                                            {r.i}
                                        </td>
                                        <td className="px-3 py-2 whitespace-nowrap text-slate-200">
                                            {r.name}
                                        </td>
                                        <td className="px-3 py-2 whitespace-nowrap font-mono tabular-nums text-slate-100">
                                            {r.norm}
                                        </td>
                                        <td className="px-3 py-2 whitespace-nowrap font-mono tabular-nums text-slate-100">
                                            {r.px}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </section>
        );
    };

    const cloneBadgeVariant = status.isCloneOn ? "good" : "bad";

    return (
        <aside className="w-pull">
            <div className="overflow-hidden border border-white/10 bg-slate-950/50 shadow-lg backdrop-blur">
                {/* 헤더 */}
                <div className="sticky top-0 z-20 border-b border-white/10 bg-slate-950/60 px-4 py-3 backdrop-blur">
                    <div className="flex items-center justify-between">
                        <div className="text-base font-extrabold text-slate-50">Status</div>

                        <Badge variant={cloneBadgeVariant}>
                            분신술 {status.isCloneOn ? "ON" : "OFF"}
                        </Badge>
                    </div>
                </div>

                {/* 본문 */}
                <div className="px-4 py-4">
                    <div className="grid gap-2 rounded-xl border border-white/10 bg-white/5 p-3 text-sm">
                        <KeyValueRow
                            label="handsDetected"
                            value={<span className="tabular-nums">{status.handsDetected}</span>}
                        />
                        <KeyValueRow
                            label="canvas"
                            value={
                                <span className="tabular-nums">
                                    {status.canvasW} × {status.canvasH}
                                </span>
                            }
                        />
                        <KeyValueRow
                            label="crossed"
                            value={
                                <Badge variant={status.crossed ? "good" : "neutral"}>
                                    {status.crossed ? "true" : "false"}
                                </Badge>
                            }
                        />
                        <KeyValueRow
                            label="indexTipDistance(px)"
                            value={
                                <span className="font-mono tabular-nums">
                                    {status.indexTipClose.toFixed(2)}
                                </span>
                            }
                        />
                    </div>

                    {renderLandmarkTable(0)}
                    {renderLandmarkTable(1)}
                </div>
            </div>
        </aside>
    );
}