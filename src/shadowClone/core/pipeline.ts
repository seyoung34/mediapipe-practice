// src/shadowClone/core/pipeline.ts
import type {
    Landmark,
    OffscreenBuffers,
    PipelineParams,
    RuntimeRefs,
    SegmentationResultLike,
    StatusState,
} from "./types";
import { detectCrossIndexGesture } from "./gesture";
import { updateMirrorFrame } from "./offscreen";
import { extractMaskU8, buildPersonLayer } from "./mask";
import { drawBaseFrame, drawLandmarksOverlay, drawPersonClonesAnimatedStagger } from "./render";

type MediaPipeHandResultLike = { landmarks?: Landmark[][] };

export function stepFrame(params: {
    nowMs: number;
    video: HTMLVideoElement;
    canvas: HTMLCanvasElement;
    ctx: CanvasRenderingContext2D;
    buffers: OffscreenBuffers;
    cfg: PipelineParams;
    runtime: RuntimeRefs;
    hand: { detectForVideo: (src: HTMLVideoElement | HTMLCanvasElement, nowMs: number) => MediaPipeHandResultLike };
    segmenter: { segmentForVideo: (src: HTMLVideoElement | HTMLCanvasElement, nowMs: number) => SegmentationResultLike };
    prevStatus: StatusState;
    setStatus: (s: StatusState) => void;
}) {
    const { nowMs, video, canvas, ctx, buffers, cfg, runtime, hand, segmenter, prevStatus, setStatus } = params;

    //비디오 프레임 없으면 반환
    if (video.videoWidth === 0 || video.videoHeight === 0) {
        return;
    }

    //비디오, 캔바스 사이즈 설정
    const w = (canvas.width = video.videoWidth);
    const h = (canvas.height = video.videoHeight);

    // 1) 프레임 소스(미러)
    let frameSource: HTMLVideoElement | HTMLCanvasElement = video;
    if (cfg.mirror) {
        updateMirrorFrame(buffers, video, w, h);
        frameSource = buffers.mirrorCanvas;
    }

    // 2) 손 인식
    const handResult = hand.detectForVideo(frameSource, nowMs);
    const landmarks = (handResult.landmarks ?? []) as Landmark[][];

    // 3) 제스처
    const gesture = detectCrossIndexGesture(landmarks, w, h);
    const ok = gesture.crossed && gesture.indexTipClose < cfg.indexTipDistanceThresholdPx;

    const isInCooldown = nowMs < runtime.cooldownUntilMs;
    const isCloneActive = nowMs < runtime.cloneEndAtMs;

    if (ok && !isCloneActive && !isInCooldown) {
        runtime.cloneStartAtMs = nowMs;
        runtime.cloneEndAtMs = nowMs + cfg.cloneDurationMs;
        runtime.cooldownUntilMs = nowMs + cfg.cooldownMs;
    }

    const cloneOn = nowMs < runtime.cloneEndAtMs;

    // 4) 기본 프레임 렌더
    drawBaseFrame(ctx, frameSource, w, h);

    // 5) 분신 ON이면 세그멘테이션 → 사람만 → 복제 애니메이션
    if (cloneOn) {
        const segResult = segmenter.segmentForVideo(frameSource, nowMs);
        const maskU8 = extractMaskU8(segResult);
        if (maskU8) {
            buildPersonLayer(
                buffers.personCtx,
                buffers.personCanvas,
                frameSource,
                w,
                h,
                maskU8,
                cfg.maskThreshold
            );

            drawPersonClonesAnimatedStagger(
                ctx,
                buffers,
                w,
                h,
                nowMs,
                runtime.cloneStartAtMs,
                { spreadMs: cfg.spreadMs, staggerSec: cfg.staggerSec }
            );
        }
    }

    // 6) 랜드마크 오버레이
    drawLandmarksOverlay(ctx, w, h, landmarks);

    // 7) status throttle
    if (nowMs - runtime.lastStatusUpdateMs > 120) {
        runtime.lastStatusUpdateMs = nowMs;

        const next: StatusState = {
            isCloneOn: cloneOn,
            handsDetected: landmarks.length,
            canvasW: w,
            canvasH: h,
            lastLandmarks: landmarks,
            crossed: gesture.crossed,
            indexTipClose: gesture.indexTipClose,
        };

        // 불필요한 렌더 줄이기(미세 최적화)
        if (
            next.isCloneOn !== prevStatus.isCloneOn ||
            next.handsDetected !== prevStatus.handsDetected ||
            next.crossed !== prevStatus.crossed ||
            Math.abs(next.indexTipClose - prevStatus.indexTipClose) > 0.5 ||
            next.canvasW !== prevStatus.canvasW ||
            next.canvasH !== prevStatus.canvasH
        ) {
            setStatus(next);
        }
    }
}