// core/sink.ts
import type { FrameData } from "./types";

export interface FrameSink {
    setFrame(frame: FrameData): void;
    flush(now: number): void;
}