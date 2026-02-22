// src/shadowClone/core/useVisionSession.ts
import { useEffect, useRef, useState } from "react";
import { FilesetResolver, HandLandmarker, ImageSegmenter } from "@mediapipe/tasks-vision";

type VisionSession = {
    hand: HandLandmarker | null;
    segmenter: ImageSegmenter | null;
    ready: boolean;
    error: string | null;
};

type Options = {
    wasmBaseUrl: string;
    handModelPath: string;
    selfieSegmenterPath: string;
    numHands: number;
};

export function useVisionSession(opts: Options): VisionSession {
    const handRef = useRef<HandLandmarker | null>(null);
    const segRef = useRef<ImageSegmenter | null>(null);

    const [ready, setReady] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let cancelled = false;

        async function load() {
            try {
                const vision = await FilesetResolver.forVisionTasks(opts.wasmBaseUrl);
                if (cancelled) return;

                const hand = await HandLandmarker.createFromOptions(vision, {
                    baseOptions: { modelAssetPath: opts.handModelPath },
                    runningMode: "VIDEO",
                    numHands: opts.numHands,
                });

                if (cancelled) {
                    hand.close();
                    return;
                }

                const segmenter = await ImageSegmenter.createFromOptions(vision, {
                    baseOptions: { modelAssetPath: opts.selfieSegmenterPath },
                    runningMode: "VIDEO",
                });

                if (cancelled) {
                    hand.close();
                    segmenter.close();
                    return;
                }

                handRef.current = hand;
                segRef.current = segmenter;
                setReady(true);
            } catch (e) {
                const msg = e instanceof Error ? e.message : "Unknown error";
                setError(msg);
            }
        }

        load();

        return () => {
            cancelled = true;
            handRef.current?.close();
            segRef.current?.close();
            handRef.current = null;
            segRef.current = null;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return { hand: handRef.current, segmenter: segRef.current, ready, error };
}