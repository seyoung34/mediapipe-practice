// src/shadowClone/core/types.ts

export type Vec2 = { x: number; y: number };

export type Landmark = { x: number; y: number; z?: number };

export type StatusState = {
    isCloneOn: boolean;
    handsDetected: number;
    canvasW: number;
    canvasH: number;
    lastLandmarks: Landmark[][];
    crossed: boolean;
    indexTipClose: number;
};

// MediaPipe 세그멘테이션 결과를 "최소한"으로 다루기 위한 타입(방어적)
export type SegmentationResultLike = {
    confidenceMasks?: Array<{
        getAsFloat32Array?: () => Float32Array;
    }>;
    categoryMask?: {
        getAsUint8Array?: () => Uint8Array;
    };
};

export type OffscreenBuffers = {
    mirrorCanvas: HTMLCanvasElement;
    mirrorCtx: CanvasRenderingContext2D;
    personCanvas: HTMLCanvasElement;
    personCtx: CanvasRenderingContext2D;
};

export type PipelineParams = {
    mirror: boolean;
    cloneDurationMs: number;
    cooldownMs: number;
    maskThreshold: number;
    indexTipDistanceThresholdPx: number;
    spreadMs: number;
    staggerSec: number;
};

export type RuntimeRefs = {
    cloneStartAtMs: number;
    cloneEndAtMs: number;
    cooldownUntilMs: number;
    lastStatusUpdateMs: number;
};