// src/shadowClone/core/geometry.ts
import type { Vec2, Landmark } from "./types";

/**두 벡터 사이 거리 반환 */
export function dist(a: Vec2, b: Vec2): number {
    return Math.hypot(a.x - b.x, a.y - b.y);
}

/**정규화 좌표를 실제 픽셀 좌표로 변환 */
export function toPx(p: Landmark, w: number, h: number): Vec2 {
    return { x: p.x * w, y: p.y * h };
}

/** 두 선분(p1-p2)과(p3-p4) 교차 판정 */
export function segmentsIntersect(p1: Vec2, p2: Vec2, p3: Vec2, p4: Vec2): boolean {
    const ccw = (a: Vec2, b: Vec2, c: Vec2) =>
        (c.y - a.y) * (b.x - a.x) > (b.y - a.y) * (c.x - a.x);

    const ab = ccw(p1, p3, p4) !== ccw(p2, p3, p4);
    const cd = ccw(p1, p2, p3) !== ccw(p1, p2, p4);
    return ab && cd;
}

export function clamp01(x: number): number {
    return Math.max(0, Math.min(1, x));
}

/**
 * 선형보간
 * @param a 시작값
 * @param b 목표값
 * @param t 진행도(0~1)
 * @returns 
 */
export function lerp(a: number, b: number, t: number): number {
    return a + (b - a) * t;
}

/**빠르게 시작 점점 느려지며 멈춤 */
export function easeOutCubic(t: number): number {
    return 1 - Math.pow(1 - t, 3);
}