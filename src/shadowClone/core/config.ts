// src/shadowClone/core/config.ts
import type { PipelineParams, StatusState, Landmark } from "./types";

/**설정값 */
export const PIPELINE_CONFIG: PipelineParams = {
    mirror: true,
    cloneDurationMs: 3000,
    cooldownMs: 5000,
    maskThreshold: 128,
    indexTipDistanceThresholdPx: 120,
    spreadMs: 1000,
    staggerSec: 0.06,
};

/**초기화 상태 */
export const INITIAL_STATUS: StatusState = {
    isCloneOn: false,
    handsDetected: 0,
    canvasW: 0,
    canvasH: 0,
    lastLandmarks: [] as Landmark[][],
    crossed: false,
    indexTipClose: 0,
};

/**손 번호, 이름 */
export const LANDMARK_NAMES: string[] = [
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

/**손 연결 선 */
export const HAND_CONNECTIONS: Array<[number, number]> = [
    [0, 1], [1, 2], [2, 3], [3, 4],      // 엄지
    [0, 5], [5, 6], [6, 7], [7, 8],      // 검지
    [0, 9], [9, 10], [10, 11], [11, 12], // 중지
    [0, 13], [13, 14], [14, 15], [15, 16], // 약지
    [0, 17], [17, 18], [18, 19], [19, 20], // 새끼
    [5, 9], [9, 13], [13, 17],           // 주먹 가로 선
];