// src/features/shadowClone/core/mask.ts
import type { SegmentationResultLike } from "./types";

export function extractMaskU8(segResult: SegmentationResultLike): Uint8ClampedArray | null {
    // 1) confidenceMasks 우선
    const cm0 = segResult.confidenceMasks?.[0];
    const f32 = cm0?.getAsFloat32Array?.();
    if (f32 && f32.length > 0) {
        const u8 = new Uint8ClampedArray(f32.length);
        for (let i = 0; i < f32.length; i++) {
            const v = Math.max(0, Math.min(1, f32[i]));
            u8[i] = Math.round(v * 255);
        }
        return u8;
    }

    // 2) categoryMask fallback
    const u8src = segResult.categoryMask?.getAsUint8Array?.();
    if (u8src && u8src.length > 0) {
        const u8 = new Uint8ClampedArray(u8src.length);
        for (let i = 0; i < u8src.length; i++) u8[i] = u8src[i] ? 255 : 0;
        return u8;
    }

    return null;
}

export function buildPersonLayer(
    personCtx: CanvasRenderingContext2D,
    personCanvas: HTMLCanvasElement,
    frameSource: HTMLVideoElement | HTMLCanvasElement,
    w: number,
    h: number,
    maskU8: Uint8ClampedArray,
    maskThreshold: number
) {
    personCanvas.width = w;
    personCanvas.height = h;

    personCtx.clearRect(0, 0, w, h);
    personCtx.drawImage(frameSource, 0, 0, w, h);

    const frame = personCtx.getImageData(0, 0, w, h);
    const fd = frame.data;

    const n = w * h;
    const len = Math.min(n, maskU8.length);

    for (let i = 0; i < len; i++) {
        const keep = maskU8[i] >= maskThreshold;
        if (!keep) fd[i * 4 + 3] = 0;
    }

    personCtx.putImageData(frame, 0, 0);
}