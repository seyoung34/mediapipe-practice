// src/shadowClone/core/gesture.ts
import type { Landmark } from "./types";
import { dist, toPx, segmentsIntersect } from "./geometry";

/**검지 교차 여부와 양손 검지 끝 사이 거리 반환 */
export function detectCrossIndexGesture(
    landmarks: Landmark[][],
    w: number,
    h: number
): { crossed: boolean; indexTipClose: number } {
    if (landmarks.length < 2) return { crossed: false, indexTipClose: 0 };

    const h0 = landmarks[0];
    const h1 = landmarks[1];

    const indexTipClose = dist(toPx(h0[8], w, h), toPx(h1[8], w, h));

    const a1 = toPx(h0[5], w, h);
    const a2 = toPx(h0[8], w, h);
    const b1 = toPx(h1[5], w, h);
    const b2 = toPx(h1[8], w, h);

    const crossed = segmentsIntersect(a1, a2, b1, b2);
    return { crossed, indexTipClose };
}