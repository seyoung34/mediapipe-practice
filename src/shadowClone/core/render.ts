// src/shadowClone/core/render.ts
import type { Landmark, OffscreenBuffers, PipelineParams } from "./types";
import { HAND_CONNECTIONS } from "./config";
import { clamp01, easeOutCubic, lerp } from "./geometry";

export function drawBaseFrame(
    ctx: CanvasRenderingContext2D,
    frameSource: HTMLVideoElement | HTMLCanvasElement,
    w: number,
    h: number
) {
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(frameSource, 0, 0, w, h);
}

export function drawLandmarksOverlay(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    landmarks: Landmark[][]
) {
    ctx.strokeStyle = "rgba(228, 15, 15, 0.9)";
    ctx.fillStyle = "rgba(60, 226, 27, 0.95)";
    ctx.lineWidth = 1;

    for (const hand of landmarks) {
        ctx.beginPath();
        for (const [a, b] of HAND_CONNECTIONS) {
            const pa = hand[a];
            const pb = hand[b];
            if (!pa || !pb) continue;
            ctx.moveTo(pa.x * w, pa.y * h);
            ctx.lineTo(pb.x * w, pb.y * h);
        }
        ctx.stroke();

        for (let i = 0; i < hand.length; i++) {
            const p = hand[i];
            ctx.beginPath();
            ctx.arc(p.x * w, p.y * h, 4, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}

/**분신 애니메이션  */
export function drawPersonClonesAnimatedStagger(
    ctx: CanvasRenderingContext2D,
    buffers: OffscreenBuffers,
    w: number,
    h: number,
    nowMs: number,
    cloneStartAtMs: number,
    params: Pick<PipelineParams, "spreadMs" | "staggerSec">
) {
    const pc = buffers.personCanvas;

    const tBase = (nowMs - cloneStartAtMs) / params.spreadMs;

    const targets = [
        { dx: -220, dy: 0 },
        { dx: 220, dy: 0 },
        { dx: -150, dy: 140 },
        { dx: 150, dy: 140 },
    ];

    for (let i = 0; i < targets.length; i++) {
        const { dx: targetDx, dy: targetDy } = targets[i];

        // staggerSec는 초 느낌이지만, 현재는 ms 기반이므로 변환
        const tRaw = tBase - i * (params.staggerSec * 1000) / params.spreadMs;
        const t = easeOutCubic(clamp01(tRaw));

        if (t <= 0) continue;

        const dx = lerp(0, targetDx, t);
        const dy = lerp(0, targetDy, t);

        const alpha = lerp(0.9, 0.35, t);
        const scale = lerp(1.0, 1.06, t);

        const drawW = w * scale;
        const drawH = h * scale;
        const offsetX = (drawW - w) / 2;
        const offsetY = (drawH - h) / 2;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.drawImage(pc, dx - offsetX, dy - offsetY, drawW, drawH);
        ctx.restore();
    }
}