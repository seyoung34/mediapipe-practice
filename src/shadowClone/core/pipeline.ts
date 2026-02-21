import type { StatusState } from "./types";
import type { VisionSession } from "./useVisionSession";
import { CONFIG } from "./config";

// offscreen, gesture, mask, render 유틸 import해서 조합

export type PipelineRefs = {
    cloneStartAt: { current: number };
    cloneEndAt: { current: number };
    cooldownUntil: { current: number };
    lastStatusAt: { current: number };
};

export function processFrame(args: {
    now: number;
    video: HTMLVideoElement;
    canvas: HTMLCanvasElement;
    ctx: CanvasRenderingContext2D;
    session: VisionSession;
    offscreen: {
        mirrorCanvas: HTMLCanvasElement;
        mirrorCtx: CanvasRenderingContext2D;
        personCanvas: HTMLCanvasElement;
        personCtx: CanvasRenderingContext2D;
    };
    refs: PipelineRefs;
    setStatus: (s: StatusState) => void;
}) {

}
