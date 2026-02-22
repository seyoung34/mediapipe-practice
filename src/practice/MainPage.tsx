import { useEffect, useRef, useState } from "react"
import SideStatus from "./components/SideStatus";
import { useStatus } from "./store/useStatus";
import { testStatusStore } from "./store/testStatusStore";
// import type { SideStatusProps } from "./types";

export default function MainPage() {

    const videoRef = useRef<HTMLVideoElement | null>(null);

    const testStateStore = useStatus();

    // ✅ input 텍스트 상태
    const [text, setText] = useState("");

    useEffect(() => {
        let stream: MediaStream | null = null;

        //최초 카메라 설정
        async function initCamera() {
            stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: "user" },  //카메라 방향 선택 옵션
                audio: false,
            })

            const video = videoRef.current;
            if (!video) {
                console.log("video null");
                return;
            }

            video.srcObject = stream;

            //비디오가 실제로 재생 가능한 상태가 될 때까지 대기
            //좀 더 알아보기
            await new Promise<void>((resolve) => {
                video.onloadedmetadata = () => resolve();
            });

            await video.play();

        }

        initCamera();

        //클린업
        return () => {
            if (stream) stream.getTracks().forEach((t) => t.stop());
        };
    }, []);

    const buttonClick = () => {
        testStatusStore.setFrame({ stringStatus: text });
        testStatusStore.flush();
    }

    return (
        <div className="flex h-screen w-pull bg-slate-300">

            {/* playInline : 비디오를 전체화면으로 띄우지 말고 페이지 안에서 재생하라
                muted : 자동 재생
                autoPlay : play()호출 안해도 자동 재생되게, muted없으면 적용안될 가능성 있음 */}
            <div className="w-2/3 h-full bg-slate-500">
                <div className="w-full h-2/3 flex items-center justify-center">
                    <video ref={videoRef} className="bg-amber-200" />
                </div>
                <div className="w-full h-1/3 bg-slate-400 flex items-center justify-center p-6">
                    <input
                        className="w-2/3 h-full bg-white text-black"
                        type="text"
                        value={text}
                        onChange={(e) => setText(e.target.value)} />
                    <button onClick={buttonClick} >전송</button>
                </div>
            </div>

            <div className="w-1/3 h-full bg-slate-600 flex items-center justify-center">
                <SideStatus statusProps={testStateStore} />
            </div>

        </div>
    )
}
