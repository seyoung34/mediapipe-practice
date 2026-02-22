// src/features/shadowClone/ShadowClonePage.tsx
import React, { useCallback, useEffect, useRef, useState } from "react";
import { createOffscreenBuffers } from "./core/offscreen";
import { PIPELINE_CONFIG, INITIAL_STATUS } from "./core/config";
import type { RuntimeRefs } from "./core/types";
import { useVisionSession } from "./core/useVisionSession";
import { useRafLoop } from "./core/useRafLoop";
import { stepFrame } from "./core/pipeline";
import { StatusPanel } from "./components/StatusPanel";

export default function ShadowClonePage() {
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    const [status, setStatus] = useState(INITIAL_STATUS);

    // offscreen buffers는 1회 생성
    const buffersRef = useRef<ReturnType<typeof createOffscreenBuffers> | null>(null);

    // runtime refs(타이머/스로틀)
    const runtimeRef = useRef<RuntimeRefs>({
        cloneStartAtMs: 0,
        cloneEndAtMs: 0,
        cooldownUntilMs: 0,
        lastStatusUpdateMs: 0,
    });

    // MediaPipe 세션 로딩
    const { hand, segmenter, ready, error } = useVisionSession({
        wasmBaseUrl: "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm",
        handModelPath: "/models/hand_landmarker.task",
        selfieSegmenterPath: "/models/selfie_segmenter_landscape.tflite",
        numHands: 2,
    });

    // 카메라 init
    useEffect(() => {
        let stream: MediaStream | null = null;
        let cancelled = false;

        async function initCamera() {
            buffersRef.current ??= createOffscreenBuffers();

            stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: "user" },
                audio: false,
            });

            if (cancelled) return;

            const video = videoRef.current;
            if (!video) return;

            video.srcObject = stream;

            await new Promise<void>((resolve) => {
                video.onloadedmetadata = () => resolve();
            });

            if (cancelled) return;
            await video.play();
        }

        initCamera();

        return () => {
            cancelled = true;
            if (stream) stream.getTracks().forEach((t) => t.stop());
        };
    }, []);

    const onFrame = useCallback(
        (nowMs: number) => {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            const buffers = buffersRef.current;

            if (!video || !canvas || !buffers) return;
            if (!hand || !segmenter) return;

            const ctx = canvas.getContext("2d");
            if (!ctx) return;

            stepFrame({
                nowMs,
                video,
                canvas,
                ctx,
                buffers,
                cfg: PIPELINE_CONFIG,
                runtime: runtimeRef.current,
                hand,
                segmenter,
                prevStatus: status,
                setStatus,
            });
        },
        [hand, segmenter, status]
    );

    // RAF loop는 "카메라+모델 준비" 되었을 때만
    useRafLoop(Boolean(ready && !error), onFrame);

    console.log(`ready : ${ready}, error : ${error}`);

    return (
        <div className="flex h-pull w-pull">
            <video ref={videoRef} playsInline muted style={{ display: "none" }} />

            {/* main */}
            <div className="h-pull w-2/3 bg-slate-500">
                <div className="h-screen w-pull flex items-center justify-center">
                    <canvas
                        ref={canvasRef}
                        className="rounded-xl fixed "
                    />
                    {!ready && <div style={{ marginTop: 8, fontSize: 13 }}>모델 로딩 중...</div>}
                    {error && <div style={{ marginTop: 8, fontSize: 13, color: "crimson" }}>{error}</div>}
                </div>
            </div>

            {/* 상태 UI */}
            <div className="flex-1 ">
                <StatusPanel status={status} />
            </div>
        </div>
    );
}