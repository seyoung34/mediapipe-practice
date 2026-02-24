/**
 * SideStateProps 
 * 사이드 상태 창 매개 변수 타입
 * title : 패널 제목
 * summary : 핵심 상태 : sideStatusSummary
 * metrics? : 확장용(성능,디버그 수치) : KVItem[]
 * logs? : 확장용(이벤트 로그) : LogItem[]
 * className? : string 
 */
// export type SideStateProps = {
//     title?: string;              // 패널 제목
//     summary: SideStatusSummary;  // 핵심 상태
//     metrics?: KVItem[];          // 확장용: 성능/디버그 수치들
//     logs?: LogItem[];            // 확장용: 이벤트 로그
//     className?: string;
// };

/**
 * Key-Value 형태의 한 줄 정보
 * - label: 왼쪽 라벨
 * - value: 오른쪽 값(문자/숫자/ReactNode 다 가능)
 * - hint: 부가 설명(작은 글씨)
 */
// export type KVItem = {
//     label: string;
//     value: React.ReactNode;
//     hint?: string;
// };

/**
 * 로그
 */
// export type LogItem = {
//     id: string; // key로 쓰기 위한 고유값(예: `${ts}-${seq}`)
//     ts: number; // Date.now()
//     level: "debug" | "info" | "warn" | "error";
//     category?: string; // gesture, segmentation, perf 등
//     message: string;
// };

/**
 * 핵심 상태
 */
// export type SideStatusSummary = {
//     isCloneOn: boolean;
//     handsDetected: number;
//     canvasW: number;
//     canvasH: number;
//     crossed: boolean;
//     indexTipClose: number;
// };


/**
 * SideStateProps
 */
export type SideStateProps = {
    message: string;
    video?: VideoState;
    canvas?: CanvasState;
}


/**
 * 비디오 상태 관리
 */
export type VideoState = {
    readyState: number;
    paused: boolean;
    ended: boolean;

    videoW: number;
    videoH: number;

    clientW: number;
    clientH: number;

    currentTime: number;
    fps?: number;
    facingMode?: string;
};

/**
 * canvas 상태 관리
 */

export type CanvasState = {

    canvasW: number;
    canvasH: number

};


export type FrameData = {
    video: {
        readyState: number;
        paused: boolean;
        ended: boolean;
        videoW: number;
        videoH: number;
        clientW: number;
        clientH: number;
        currentTime: number;
    };
    canvas: {
        canvasW: number;
        canvasH: number;
    };
};