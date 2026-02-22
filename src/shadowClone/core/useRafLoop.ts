// src/shadowClone/core/useRafLoop.ts
import { useEffect, useRef } from "react";

export function useRafLoop(enabled: boolean, onFrame: (nowMs: number) => void) {
    const rafRef = useRef<number | null>(null);

    useEffect(() => {
        if (!enabled) return;

        const loop = (now: number) => {
            onFrame(now);
            rafRef.current = requestAnimationFrame(loop);
        };

        rafRef.current = requestAnimationFrame(loop);

        return () => {
            if (rafRef.current) cancelAnimationFrame(rafRef.current);
            rafRef.current = null;
        };
    }, [enabled, onFrame]);
}