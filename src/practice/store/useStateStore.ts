import { useSyncExternalStore } from "react";
import { stateStore } from "./stateStore";

export function useStateStore() {
    return useSyncExternalStore(stateStore.subscribe, stateStore.getSnapshot);

}
