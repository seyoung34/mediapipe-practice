import React, { useEffect, useRef, useState } from "react";
import {
    FilesetResolver,
    HandLandmarker,
    ImageSegmenter,
} from "@mediapipe/tasks-vision";

type Vec2 = { x: number; y: number };
type Landmark = { x: number; y: number; z?: number };

const LANDMARK_NAMES: string[] = [
    "0. WRIST",
    "1. THUMB_CMC",
    "2. THUMB_MCP",
    "3. THUMB_IP",
    "4. THUMB_TIP",
    "5. INDEX_FINGER_MCP",
    "6. INDEX_FINGER_PIP",
    "7. INDEX_FINGER_DIP",
    "8. INDEX_FINGER_TIP",
    "9. MIDDLE_FINGER_MCP",
    "10. MIDDLE_FINGER_PIP",
    "11. MIDDLE_FINGER_DIP",
    "12. MIDDLE_FINGER_TIP",
    "13. RING_FINGER_MCP",
    "14. RING_FINGER_PIP",
    "15. RING_FINGER_DIP",
    "16. RING_FINGER_TIP",
    "17. PINKY_MCP",
    "18. PINKY_PIP",
    "19. PINKY_DIP",
    "20. PINKY_TIP",
];

const HAND_CONNECTIONS: Array<[number, number]> = [
    [0, 1], [1, 2], [2, 3], [3, 4], //엄지
    [0, 5], [5, 6], [6, 7], [7, 8], //검지
    [0, 9], [9, 10], [10, 11], [11, 12],    //중지
    [0, 13], [13, 14], [14, 15], [15, 16],  //약지
    [0, 17], [17, 18], [18, 19], [19, 20],  //새끼
    [5, 9], [9, 13], [13, 17],  //주먹가로선
];

/**두 벡터 사이 거리 반환 */
function dist(a: Vec2, b: Vec2) {
    return Math.hypot(a.x - b.x, a.y - b.y);
}

/**정규화 좌표를 실제 픽셀 좌표로 변환 */
function toPx(p: Landmark, w: number, h: number): Vec2 {
    return { x: p.x * w, y: p.y * h };
}

/** 두 선분(p1-p2)과(p3-p4) 교차 판정 */
function segmentsIntersect(p1: Vec2, p2: Vec2, p3: Vec2, p4: Vec2): boolean {
    const ccw = (a: Vec2, b: Vec2, c: Vec2) =>
        (c.y - a.y) * (b.x - a.x) > (b.y - a.y) * (c.x - a.x);  //외적으로 방향 알기

    const ab = ccw(p1, p3, p4) !== ccw(p2, p3, p4); //다르면 a와b는 c-d와 다른 방향
    const cd = ccw(p1, p2, p3) !== ccw(p1, p2, p4);
    return ab && cd;
}

/**상태 표기 정보 */
type StatusState = {
    isCloneOn: boolean;
    handsDetected: number;
    canvasW: number;
    canvasH: number;
    lastLandmarks: Landmark[][];
    crossed: boolean;
    indexTipClose: number;
};

/**메인  */
export default function ShadowCloneHandsFilter() {
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    const handLandmarkerRef = useRef<HandLandmarker | null>(null);
    const segmenterRef = useRef<ImageSegmenter | null>(null);

    const rafRef = useRef<number | null>(null);

    // 분신술 지속/쿨다운
    const cloneEndAtRef = useRef<number>(0);
    const cooldownUntilRef = useRef<number>(0);

    // status throttle
    const lastStatusUpdateTsRef = useRef<number>(0);


    const cloneStartAtRef = useRef<number>(0); // 분신술 시작 시점(ms)


    const [status, setStatus] = useState<StatusState>({
        isCloneOn: false,
        handsDetected: 0,
        canvasW: 0,
        canvasH: 0,
        lastLandmarks: [],
        crossed: false,
        indexTipClose: 0,
    });

    // 미러 프레임 소스(좌표계 통일용)
    const mirrorCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const mirrorCtxRef = useRef<CanvasRenderingContext2D | null>(null);

    // 사람만 추출(배경 투명)용 캔버스
    const personCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const personCtxRef = useRef<CanvasRenderingContext2D | null>(null);

    // ====== 설정 ======
    const MIRROR = true;            // 좌우 반전
    const CLONE_DURATION_MS = 3000; // 분신 지속시간
    const COOLDOWN_MS = 5000;        // 재발동 쿨다운
    const MASK_THRESHOLD = 128;     // 0~255 임계값

    /**검지 교차 여부와 양손 검지 끝 사이 거리 반환 */
    function detectCrossIndexGesture(
        landmarks: Landmark[][],
        w: number,
        h: number
    ): { crossed: boolean; indexTipClose: number } {
        if (landmarks.length < 2) return { crossed: false, indexTipClose: 0 };

        const h0 = landmarks[0];    //첫번째 손
        const h1 = landmarks[1];    //두번째 손

        const indexTipClose = dist(toPx(h0[8], w, h), toPx(h1[8], w, h));   //양손 검지 끝 사이의 거리 

        const a1 = toPx(h0[5], w, h);   //첫번째 손 검지 시작
        const a2 = toPx(h0[8], w, h);   //첫번째 손 검지 끝
        const b1 = toPx(h1[5], w, h);   //두번째 손 검지 시작
        const b2 = toPx(h1[8], w, h);   //두번째 손 검지 끝

        const crossed = segmentsIntersect(a1, a2, b1, b2);  //검지 교차 판정

        return { crossed, indexTipClose };
    }

    /**
     * 미러 프레임 생성: video -> mirrorCanvas (좌표계 통일)
     */
    function updateMirrorFrame(video: HTMLVideoElement, w: number, h: number) {
        const mc = mirrorCanvasRef.current!;
        const mctx = mirrorCtxRef.current!;
        mc.width = w;
        mc.height = h;

        mctx.save();
        mctx.clearRect(0, 0, w, h);
        // 좌우 반전
        mctx.scale(-1, 1);
        mctx.drawImage(video, -w, 0, w, h);
        mctx.restore();
    }

    /**
     * 세그멘테이션 결과에서 mask(U8: 0~255, 길이 w*h)를 최대한 방어적으로 추출
     * - confidenceMasks (Float32Array 0~1) 우선
     * - 없으면 categoryMask (Uint8Array 0/1 또는 라벨) 사용
     */
    function extractMaskU8(segResult: unknown): Uint8ClampedArray | null {
        const anySeg: any = segResult as any;

        // 1) confidenceMasks가 있는 경우
        if (anySeg?.confidenceMasks?.length) {
            // 보통 0번이 foreground/person인 경우가 많지만 모델에 따라 다를 수 있음
            const cm0 = anySeg.confidenceMasks[0];
            const f32: Float32Array | undefined = cm0?.getAsFloat32Array?.();
            if (f32 && f32.length > 0) {
                const u8 = new Uint8ClampedArray(f32.length);
                for (let i = 0; i < f32.length; i++) {
                    const v = Math.max(0, Math.min(1, f32[i]));
                    u8[i] = Math.round(v * 255);
                }
                return u8;
            }
        }

        // 2) categoryMask가 있는 경우
        if (anySeg?.categoryMask?.getAsUint8Array) {
            const u8src: Uint8Array = anySeg.categoryMask.getAsUint8Array();
            if (u8src && u8src.length > 0) {
                const u8 = new Uint8ClampedArray(u8src.length);
                // 0/1이면 255로 확장, 라벨이면 0/255로 간단히 취급(필요 시 여기 튜닝)
                for (let i = 0; i < u8src.length; i++) u8[i] = u8src[i] ? 255 : 0;
                return u8;
            }
        }

        return null;
    }

    /**
     * personCanvas에 "사람만" 남기기 (배경 alpha=0)
     * - frameSource(미러된 canvas or 원본 video)를 먼저 그린 뒤
     * - mask로 alpha를 깎는다.
     */
    function buildPersonLayer(
        frameSource: HTMLVideoElement | HTMLCanvasElement,
        w: number,
        h: number,
        maskU8: Uint8ClampedArray
    ) {
        const pc = personCanvasRef.current!;
        const pctx = personCtxRef.current!;
        pc.width = w;
        pc.height = h;

        pctx.clearRect(0, 0, w, h);
        pctx.drawImage(frameSource, 0, 0, w, h);

        const frame = pctx.getImageData(0, 0, w, h);
        const fd = frame.data;

        const n = w * h;
        // maskU8 길이가 n이 아닐 가능성도 있으니 최소 길이로 처리
        const len = Math.min(n, maskU8.length);

        for (let i = 0; i < len; i++) {
            const keep = maskU8[i] >= MASK_THRESHOLD;
            if (!keep) fd[i * 4 + 3] = 0;
        }

        pctx.putImageData(frame, 0, 0);
    }


    function clamp01(x: number) {
        return Math.max(0, Math.min(1, x));
    }

    /**
     * 선형보간
     * @param a 시작값
     * @param b 목표값
     * @param t 진행도(0~1)
     * @returns 
     */
    function lerp(a: number, b: number, t: number) {
        return a + (b - a) * t;
    }

    /**빠르게 시작 점점 느려지며 멈춤 */
    function easeOutCubic(t: number) {
        return 1 - Math.pow(1 - t, 3);
    }

    /**
     * 사람 레이어 분신을 "퍼져 나가는" 애니메이션 + 스태거(시간차)
     * - now: performance.now()
     */
    function drawPersonClonesAnimatedStagger(
        ctx: CanvasRenderingContext2D,
        w: number,
        h: number,
        now: number
    ) {
        const pc = personCanvasRef.current!;
        const startAt = cloneStartAtRef.current;

        // 퍼짐이 완료되는 시간(ms)
        const SPREAD_MS = 1000;

        // 스태거 지연(초) 느낌: 분신 간 시간차
        // 0.06이면 "60ms" 정도. 0.04~0.10 사이가 보통 자연스러움
        const STAGGER = 0.06;

        const tRawBase = (now - startAt) / SPREAD_MS;

        // 최종 퍼짐 위치(원하는 배치로 조절)
        const targets = [
            { dx: -220, dy: 0 },
            { dx: 220, dy: 0 },
            { dx: -150, dy: 140 },
            { dx: 150, dy: 140 },
        ];

        for (let i = 0; i < targets.length; i++) {
            const target = targets[i];

            // 스태거: i번째 분신은 t가 조금 늦게 시작
            const tRaw = tRawBase - i * STAGGER;
            const t = easeOutCubic(clamp01(tRaw));

            // 아직 시작 전이면(=t=0) 굳이 안 그려도 됨 (선택)
            if (t <= 0) continue;

            const dx = lerp(0, target.dx, t);
            const dy = lerp(0, target.dy, t);

            // 알파/스케일도 t에 따라 변화
            const alpha = lerp(0.5, 0.9, t);
            const scale = lerp(0.5, 1.0, t);

            const drawW = w * scale;
            const drawH = h * scale;

            // 확대 시 중앙 보정
            const offsetX = (drawW - w) / 2;
            const offsetY = (drawH - h) / 2;

            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.globalAlpha = 1;

            ctx.drawImage(
                pc,
                dx - offsetX,
                dy - offsetY,
                drawW,
                drawH
            );

            ctx.restore();
        }
    }



    /**
     * 랜드마크 오버레이
     */
    function drawLandmarksOverlay(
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
                const pa = hand[a]; //좌표값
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

    useEffect(() => {
        let stream: MediaStream | null = null;
        let cancelled = false;

        async function init() {
            // offscreen 캔버스 준비
            const mc = document.createElement("canvas");
            const mctx = mc.getContext("2d");
            if (!mctx) return;
            mirrorCanvasRef.current = mc;
            mirrorCtxRef.current = mctx;

            const pc = document.createElement("canvas");
            const pctx = pc.getContext("2d");
            if (!pctx) return;
            personCanvasRef.current = pc;
            personCtxRef.current = pctx;

            // 카메라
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

            // WASM 로더
            const vision = await FilesetResolver.forVisionTasks(
                "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
            );
            if (cancelled) return;

            // HandLandmarker
            const hand = await HandLandmarker.createFromOptions(vision, {
                baseOptions: { modelAssetPath: "/models/hand_landmarker.task" },
                runningMode: "VIDEO",
                numHands: 2,
            });
            if (cancelled) {
                hand.close();
                return;
            }
            handLandmarkerRef.current = hand;

            // ImageSegmenter (사람 전체 세그멘테이션)
            const segmenter = await ImageSegmenter.createFromOptions(vision, {
                baseOptions: { modelAssetPath: "/models/selfie_segmenter_landscape.tflite" },
                runningMode: "VIDEO",
            });

            if (cancelled) {
                segmenter.close();
                return;
            }
            segmenterRef.current = segmenter;

            loop();
        }

        function loop() {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            const hand = handLandmarkerRef.current;
            const segmenter = segmenterRef.current;

            if (!video || !canvas || !hand || !segmenter) {
                rafRef.current = requestAnimationFrame(loop);
                return;
            }

            const w = (canvas.width = video.videoWidth || 640);
            const h = (canvas.height = video.videoHeight || 480);

            const ctx = canvas.getContext("2d");
            if (!ctx) return;

            const now = performance.now();

            // 1) 프레임 소스 결정(미러 좌표계 통일)
            const frameSource: HTMLVideoElement | HTMLCanvasElement = MIRROR
                ? (updateMirrorFrame(video, w, h), mirrorCanvasRef.current!)
                : video;

            // 2) 손 추론(프레임 소스는 video로 해도 되지만, 좌표계 통일 위해 frameSource를 사용)
            // 대부분의 Tasks는 canvas도 입력으로 받을 수 있는 형태로 설계되어 있음.
            const result = hand.detectForVideo(frameSource as any, now);
            const landmarks = (result.landmarks ?? []) as unknown as Landmark[][];

            // 3) 제스처 감지
            const gesture = detectCrossIndexGesture(landmarks, w, h);
            const ok = gesture.crossed && gesture.indexTipClose < 120;

            const isInCooldown = now < cooldownUntilRef.current;
            const isCloneActive = now < cloneEndAtRef.current;

            if (ok && !isCloneActive && !isInCooldown) {
                cloneStartAtRef.current = now;
                cloneEndAtRef.current = now + CLONE_DURATION_MS;
                cooldownUntilRef.current = now + COOLDOWN_MS;
            }

            const cloneOn = now < cloneEndAtRef.current;

            // 4) 렌더 베이스 (항상 원본 프레임)
            ctx.clearRect(0, 0, w, h);
            ctx.drawImage(frameSource, 0, 0, w, h);

            // 5) 분신 ON일 때만 세그멘테이션 → 사람 레이어 생성 → 사람만 복제
            if (cloneOn) {
                const segResult = segmenter.segmentForVideo(frameSource as any, now);
                const maskU8 = extractMaskU8(segResult);

                if (maskU8) {
                    buildPersonLayer(frameSource, w, h, maskU8);
                    drawPersonClonesAnimatedStagger(ctx, w, h, now);

                }
            }

            // 6) 랜드마크 오버레이(원하면 cloneOn일 때만 표시로 바꿔도 됨)
            drawLandmarksOverlay(ctx, w, h, landmarks);

            // 7) status 업데이트(throttle)
            if (now - lastStatusUpdateTsRef.current > 120) {
                lastStatusUpdateTsRef.current = now;
                setStatus({
                    isCloneOn: cloneOn,
                    handsDetected: landmarks.length,
                    canvasW: w,
                    canvasH: h,
                    lastLandmarks: landmarks,
                    crossed: gesture.crossed,
                    indexTipClose: gesture.indexTipClose,
                });
            }

            rafRef.current = requestAnimationFrame(loop);
        }

        init();

        return () => {
            cancelled = true;
            if (rafRef.current) cancelAnimationFrame(rafRef.current);
            handLandmarkerRef.current?.close();
            segmenterRef.current?.close();
            if (stream) stream.getTracks().forEach((t) => t.stop());
        };
    }, []);

    // ===== status 패널: 손이 없어도 21행 유지 =====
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
            <div style={{ marginTop: 12 }}>
                <div style={{ fontWeight: 700, marginBottom: 6 }}>
                    손 {handIndex + 1} {hand ? "(감지됨)" : "(감지 안 됨)"}
                </div>

                <div
                    style={{
                        maxHeight: 320,
                        overflow: "auto",
                        border: "1px solid #ddd",
                        borderRadius: 8,
                    }}
                >
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                        <thead>
                            <tr>
                                <th style={{ textAlign: "left", padding: 8, borderBottom: "1px solid #eee" }}>Index</th>
                                <th style={{ textAlign: "left", padding: 8, borderBottom: "1px solid #eee" }}>Name</th>
                                <th style={{ textAlign: "left", padding: 8, borderBottom: "1px solid #eee" }}>Norm(x,y)</th>
                                <th style={{ textAlign: "left", padding: 8, borderBottom: "1px solid #eee" }}>Px(x,y)</th>
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map((r) => (
                                <tr key={r.i}>
                                    <td style={{ padding: 8, borderBottom: "1px solid #f3f3f3", whiteSpace: "nowrap" }}>{r.i}</td>
                                    <td style={{ padding: 8, borderBottom: "1px solid #f3f3f3", whiteSpace: "nowrap" }}>{r.name}</td>
                                    <td style={{ padding: 8, borderBottom: "1px solid #f3f3f3", whiteSpace: "nowrap" }}>{r.norm}</td>
                                    <td style={{ padding: 8, borderBottom: "1px solid #f3f3f3", whiteSpace: "nowrap" }}>{r.px}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        );
    };

    return (
        <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
            <video ref={videoRef} playsInline muted style={{ display: "none" }} />

            <div style={{ flex: "0 0 auto" }}>
                <canvas
                    ref={canvasRef}
                    style={{
                        width: "min(720px, 92vw)",
                        borderRadius: 16,
                        background: "#000",
                    }}
                />
            </div>

            <div
                style={{
                    width: 420,
                    maxWidth: "92vw",
                    border: "1px solid #ddd",
                    borderRadius: 16,
                    padding: 14,
                }}
            >
                <div style={{ fontWeight: 800, fontSize: 16 }}>Status</div>

                <div style={{ marginTop: 10, lineHeight: 1.7, fontSize: 13 }}>
                    <div>분신술: <b>{status.isCloneOn ? "ON" : "OFF"}</b> ({CLONE_DURATION_MS / 1000}초 유지)</div>
                    <div>handsDetected: <b>{status.handsDetected}</b></div>
                    <div>canvas: <b>{status.canvasW} x {status.canvasH}</b></div>
                    <div>crossed: <b>{status.crossed ? "true" : "false"}</b></div>
                    <div>indexTipDistance(px): <b>{status.indexTipClose.toFixed(2)}</b></div>
                    <div style={{ marginTop: 6, color: "#555" }}>
                        ImageSegmenter 문서: https://ai.google.dev/edge/mediapipe/solutions/vision/image_segmenter/web_js
                    </div>
                </div>

                {renderLandmarkTable(0)}
                {renderLandmarkTable(1)}
            </div>
        </div>
    );
}
