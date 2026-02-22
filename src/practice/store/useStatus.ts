import { useSyncExternalStore } from "react";
import { statusStore } from "./statusStore";
import { testStatusStore } from "./testStatusStore";

// export function useStatus() {
//     return useSyncExternalStore(statusStore.subscribe, statusStore.getSnapshot);
// }

export function useStatus() {
    return useSyncExternalStore(testStatusStore.subscribe, testStatusStore.getSnapshot);
}