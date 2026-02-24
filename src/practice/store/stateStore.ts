// import type { SideStatusSummary } from "../types";

import type { SideStateProps } from "../types";

/**
 * 리스너 = React가 구독할 때 등록하는 콜백
 */
type Listener = () => void;

/**
 * StateStore
 * - setFrame(): 프레임마다 호출 (고빈도)
 * - flush(): UI 갱신이 필요할 때만 notify (저빈도)
 *
 * 핵심은 "프레임 업데이트"와 "리렌더 트리거"를 분리하는 것.
 */
class StateStore {
    private state: SideStateProps;
    private listeners = new Set<Listener>();

    // flush 빈도 조절용
    private lastFlushAt = 0;
    private flushIntervalMs = 120; //반복 시간

    // flush가 실제로 필요한지(변경이 있었는지)
    private dirty = false;

    constructor(initial: SideStateProps) {
        this.state = initial;
    }

    /**
     * React가 읽는 스냅샷
     */
    getSnapshot = () => this.state;

    /**
     * React가 구독/해제할 때 사용
     */
    subscribe = (listener: Listener) => {
        this.listeners.add(listener);
        return () => this.listeners.delete(listener);
    };

    /**
     * 프레임마다 호출해도 되는 업데이트
     * - state를 갱신하지만 즉시 notify하지 않는다.
     */
    setFrame = (patch: Partial<SideStateProps>) => {
        this.state = { ...this.state, ...patch };
        this.dirty = true;
    };

    /**
     * UI 갱신(리렌더)을 일으키는 함수
     * - throttle 적용: 너무 자주 리렌더하지 않게
     */
    flush = (nowMs: number = performance.now()) => {
        if (!this.dirty) return;

        const elapsed = nowMs - this.lastFlushAt;
        if (elapsed < this.flushIntervalMs) return;

        this.lastFlushAt = nowMs;
        this.dirty = false;

        // 구독자들에게 변경 알림
        this.listeners.forEach((l) => l());
    };

    /**
     * flush 주기를 변경하고 싶을 때 사용
     */
    setFlushIntervalMs = (ms: number) => {
        this.flushIntervalMs = Math.max(16, ms); // 최소 16ms
    };
}

/**
 * 초기 상태(앱 실행 시 기본값)
 */
// export const stateStore = new StateStore({
//     isCloneOn: false,
//     handsDetected: 0,
//     canvasW: 0,
//     canvasH: 0,
//     crossed: false,
//     indexTipClose: 0,
// });

/**
 * 초기 상태
 */
export const stateStore = new StateStore({
    message: "초기 상태",
})

