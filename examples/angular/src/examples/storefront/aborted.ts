import { type AbortReason, isAborted } from "@fragiola/command-bus-angular";

/** Runs `onAbort` when the bus stopped the call; any other error is a real one. */
export function aborted(onAbort: (reason: AbortReason) => void) {
    return (error: unknown) => {
        if (!isAborted(error)) throw error;
        onAbort(error.reason);
    };
}
