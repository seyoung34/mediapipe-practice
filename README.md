src/
  features/shadowClone/
    ShadowClonePage.tsx              // UI 조립(캔버스 + 패널)
    components/
      StatusPanel.tsx                // status 표시
    core/
      types.ts                       // Landmark, StatusState 등 타입
      config.ts                      // MIRROR, duration 등 설정
      geometry.ts                    // dist, segmentsIntersect 등 순수 함수
      gesture.ts                     // detectCrossIndexGesture 같은 판정
      render.ts                      // drawLandmarksOverlay, drawClones 등 렌더 유틸
      mask.ts                        // extractMaskU8, buildPersonLayer
      offscreen.ts                   // mirrorCanvas/personCanvas 생성/관리
      pipeline.ts                    // loop 1프레임 처리 함수(핵심)
      useVisionSession.ts            // 모델 로딩 hook (HandLandmarker/ImageSegmenter)
      useRafLoop.ts                  // requestAnimationFrame 루프 hook
