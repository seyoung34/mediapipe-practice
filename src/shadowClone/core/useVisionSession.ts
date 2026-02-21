import { useEffect, useRef, useState } from "react";
import { FilesetResolver, HandLandmarker, ImageSegmenter } from "@mediapipe/tasks-vision";

export type VisionSession = {
    hand: HandLandmarker;
    segmenter: ImageSegmenter;
};

export function useVisionSession() {
    const sessionRef = useRef<VisionSession | null>(null);
    const [ready, setReady] = useState(false);
    const [error, setError] = useState<unknown>(null);

    useEffect(() => {
        let cancelled = false;

        async function init() {
            try {
                const vision = await FilesetResolver.forVisionTasks(
                    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
                );

                const hand = await HandLandmarker.createFromOptions(vision, {
                    baseOptions: { modelAssetPath: "/models/hand_landmarker.task" },
                    runningMode: "VIDEO",
                    numHands: 2,
                });

                const segmenter = await ImageSegmenter.createFromOptions(vision, {
                    // ✅ 권장: .task 사용 (tflite는 버전/옵션에 따라 호환 이슈 가능)
                    baseOptions: { modelAssetPath: "/models/selfie_segmenter.task" },
                    runningMode: "VIDEO",
                });

                if (cancelled) {
                    hand.close();
                    segmenter.close();
                    return;
                }

                sessionRef.current = { hand, segmenter };
                setReady(true);
            } catch (e) {
                setError(e);
            }
        }

        init();

        return () => {
            cancelled = true;
            sessionRef.current?.hand.close();
            sessionRef.current?.segmenter.close();
            sessionRef.current = null;
        };
    }, []);

    return { sessionRef, ready, error };
}
