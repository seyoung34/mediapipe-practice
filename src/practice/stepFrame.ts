import { statusStore } from "./store/statusStore";


export function stepFrame(now: number) {
    // ... 손 추론/제스처/세그멘테이션 처리

    //   statusStore.setFrame({
    //     isCloneOn: cloneOn,
    //     handsDetected: landmarks.length,
    //     canvasW: w,
    //     canvasH: h,
    //     crossed: gesture.crossed,
    //     indexTipClose: gesture.indexTipClose,
    //     lastLandmarks: landmarks,
    //   });

    //   // ✅ 프레임 끝에서 flush(리렌더 throttle)
    //   statusStore.flush(now);
}