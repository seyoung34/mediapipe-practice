import type { FrameSink } from "./sink";
import type { FrameData } from "./types";

/**
 * pipeline의 목적
 * - "프레임 1회 처리"를 담당한다.
 * - 입력(video)에서 필요한 정보를 읽고, store에 반영한다.
 * - flush 타이밍(=UI 갱신 빈도)을 조절해 성능을 안정화한다.
 *
 * 주의:
 * - stepFrame 자체는 "한 번"만 처리한다.
 * - 매 프레임 반복 호출은 requestAnimationFrame 루프(혹은 useRafLoop)가 담당한다.
 */
export type PipelineContext = {
    video: HTMLVideoElement;
    canvas: HTMLCanvasElement;
    sink: FrameSink;

    /**
     * status 패널(React UI)을 너무 자주 리렌더하지 않도록
     * flush를 몇 ms에 한 번 할지 정한다.
     */
    flushIntervalMs?: number;
};

export function createPipeline(ctx: PipelineContext) {
    const { video, canvas, sink } = ctx;
    // const flushIntervalMs = ctx.flushIntervalMs ?? 200;

    const canvasCtx = canvas.getContext("2d");


    // 마지막으로 flush한 시각(성능 최적화용)
    // let lastFlushAt = 0;

    let lastCanvasW = 0;
    let lastCanvasH = 0;

    /**
     * 프레임 1회 처리
     * - video에서 상태를 읽어서 statusStore.setFrame으로 저장
     * - canvas에 미러 프레임 렌더
     * - 일정 간격으로만 statusStore.flush() 호출
     */
    function stepFrame(now: number) {
        // video 메타데이터가 아직 준비 안 된 경우(초기에 흔함)
        // videoWidth/videoHeight가 0이면 mediapipe 같은 곳에서 오류를 유발할 수 있으니
        // "상태만" 업데이트하고, 너의 비전 추론은 이 조건을 통과한 뒤에 하게끔 설계하는 게 안전하다.
        const videoW = video.videoWidth;
        const videoH = video.videoHeight;

        //가드
        if (videoW === 0 || videoH === 0 || !canvasCtx) return;

        //필요시 캔버스 리사이즈
        if (lastCanvasW !== videoW || lastCanvasH !== videoH) {
            canvas.width = videoW;
            canvas.height = videoH;
            lastCanvasW = videoW;
            lastCanvasH = videoH;
        }

        //미러 렌더
        updateMirrorFrame(video, canvasCtx, videoW, videoH);

        const frame: FrameData = {
            video: {
                readyState: video.readyState,
                paused: video.paused,
                ended: video.ended,
                videoW,
                videoH,
                clientW: video.clientWidth,
                clientH: video.clientHeight,
                currentTime: video.currentTime,
            },
            canvas: {
                canvasW: canvas.width,
                canvasH: canvas.height,
            },
        };

        //sink(상태 저장/출력)
        sink.setFrame(frame);
        sink.flush(now);

        return;

    }

    return { stepFrame };
}

function updateMirrorFrame(
    video: HTMLVideoElement,
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number) {

    if (!ctx) return;
    if (video.videoWidth === 0 || video.videoHeight === 0) return;

    ctx.save();  //현재 컨텍스트 상태(변환, 알파, 스타일 등)를 스택
    ctx.clearRect(0, 0, w, h);
    ctx.scale(-1, 1);
    ctx.drawImage(video, -w, 0, w, h);
    ctx.restore();

}