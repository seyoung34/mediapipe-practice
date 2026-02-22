// src/shadowClone/core/offscreen.ts
import type { OffscreenBuffers } from "./types";

export function createOffscreenBuffers(): OffscreenBuffers {
    const mirrorCanvas = document.createElement("canvas");
    const mirrorCtx = mirrorCanvas.getContext("2d");
    if (!mirrorCtx) throw new Error("Failed to create mirror canvas ctx");

    const personCanvas = document.createElement("canvas");
    const personCtx = personCanvas.getContext("2d");
    if (!personCtx) throw new Error("Failed to create person canvas ctx");

    return { mirrorCanvas, mirrorCtx, personCanvas, personCtx };
}

export function updateMirrorFrame(
    buffers: OffscreenBuffers,
    video: HTMLVideoElement,
    w: number,
    h: number
) {
    buffers.mirrorCanvas.width = w;
    buffers.mirrorCanvas.height = h;

    const ctx = buffers.mirrorCtx;
    ctx.save();
    ctx.clearRect(0, 0, w, h);
    ctx.scale(-1, 1);
    ctx.drawImage(video, -w, 0, w, h);
    ctx.restore();
}