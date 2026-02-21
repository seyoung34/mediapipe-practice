export type Vec2 = { x: number; y: number };
export type Landmark = { x: number; y: number; z?: number };

export type StatusState = {
    isCloneOn: boolean;
    handsDetected: number;
    canvasW: number;
    canvasH: number;
    lastLandmarks: Landmark[][];
    crossed: boolean;
    indexTipClose: number;
};
