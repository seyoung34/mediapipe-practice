import { useEffect, useRef, useState } from "react"
import SideStatus from "./components/SideState";
import { useStateStore } from "./store/useStateStore";
import { createPipeline } from "./pipeline";
import { createStatusStoreSink } from "./store/stateStoreSink";
// import type { SideStatusProps } from "./types";

export default function MainPage() {

    const videoRef = useRef<HTMLVideoElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);


    const sideState = useStateStore();

    // 임시 하단 정보 창 내용
    const [text, setText] = useState("");



    useEffect(() => {
        let stream: MediaStream | null = null;
        let cancelled = false;
        let rafId = 0;

        // pipeline 인스턴스는 video가 준비된 뒤에 생성한다.
        let pipeline: ReturnType<typeof createPipeline> | null = null;

        //최초 설정
        async function init() {

            //카메라 스트림 획득
            stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: "user" },  //카메라 방향 선택 옵션
                audio: false,
            })
            if (cancelled) return;

            //비디오
            const video = videoRef.current;
            if (!video) {
                console.log("video null");
                return;
            }
            //Canvas
            const canvas = canvasRef.current;
            if (!canvas) {
                console.log("canvs null");
                return;
            }

            //video에 스트림 연결
            video.srcObject = stream;

            //비디오가 실제로 재생 가능한 상태가 될 때까지 대기 //좀 더 알아보기
            await new Promise<void>((resolve) => {
                video.onloadedmetadata = () => resolve();
            });
            if (cancelled) return;
            await video.play(); //비디오 재생
            if (cancelled) return;

            const sink = createStatusStoreSink();

            //파이프 라인 생성
            pipeline = createPipeline({ video, canvas, sink, flushIntervalMs: 200 });

            // 6) RAF 루프 시작
            const loop = (now: number) => {

                // videoRef는 매번 읽지 않아도 되지만,
                // pipeline 내부에서 video를 들고 있으므로 여기서는 pipeline 존재만 확인하면 된다.
                pipeline?.stepFrame(now);

                //requestAnimationFrame : 화면을 다시 그리기 직전에 호출해주는 콜백 예약 함수
                rafId = requestAnimationFrame(loop);
            };

            rafId = requestAnimationFrame(loop);
        }
        init();

        //클린업
        return () => {
            cancelled = true;

            if (rafId) cancelAnimationFrame(rafId);

            if (stream) stream.getTracks().forEach((t) => t.stop());
        };
    }, []);

    return (
        <div className="flex h-screen w-full bg-slate-300">

            {/* playInline : 비디오를 전체화면으로 띄우지 말고 페이지 안에서 재생하라
                muted : 자동 재생
                autoPlay : play()호출 안해도 자동 재생되게, muted없으면 적용안될 가능성 있음 */}
            <div className="w-2/3 h-full bg-slate-500">

                <div className="w-full h-2/3 flex items-center justify-center">
                    <video ref={videoRef} className="bg-amber-200 hidden" />
                    <canvas ref={canvasRef} className="" />
                </div>

                {/* 하단 정보창 */}
                <div className="w-full h-1/3 bg-slate-400 flex items-center justify-center p-6">
                    <input
                        className="w-2/3 h-full bg-white text-black"
                        type="text"
                        value={text}
                        onChange={(e) => setText(e.target.value)} />
                    {/* <button onClick={buttonClick} >전송</button> */}
                </div>
            </div>

            <div className="w-1/3 h-full bg-slate-600 flex items-center justify-center">
                <SideStatus statusProps={sideState} />
            </div>

        </div>
    )
}
