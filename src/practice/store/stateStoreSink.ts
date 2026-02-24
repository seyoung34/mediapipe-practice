// store/statusStoreSink.ts
import type { FrameSink } from "../sink";
import type { FrameData } from "../types";
import { stateStore } from "./stateStore";

export function createStatusStoreSink(flushIntervalMs = 200): FrameSink {
    let lastFlushAt = 0;

    return {
        setFrame(frame: FrameData) {
            stateStore.setFrame(frame);
        },
        flush(now: number) {
            if (now - lastFlushAt >= flushIntervalMs) {
                lastFlushAt = now;
                stateStore.flush();
            }
        },
    };
}