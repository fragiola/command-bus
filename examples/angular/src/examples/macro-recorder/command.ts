import {
    type AsyncAction,
    createCommand,
    createCommandInjectors,
    type SyncAction,
} from "@fragiola/command-bus-angular";
import type { Ink, Tool } from "./data";

/**
 * Every interaction of the editor is a command: a name and a payload that says everything the
 * command needs. That is what makes a session something a listener can record and play back.
 */
export interface Actions {
    pixel: {
        paint: SyncAction<{ cell: number; ink: Ink }>;
        erase: SyncAction<{ cell: number }>;
    };
    canvas: {
        fill: SyncAction<{ ink: Ink }>;
        clear: SyncAction;
    };
    brush: {
        pick: SyncAction<Tool>;
    };
    macro: {
        record: SyncAction;
        stop: SyncAction;
        /** Clears the canvas and plays the recording back, one step at a time. */
        replay: AsyncAction;
    };
    history: {
        undo: SyncAction;
    };
}

// One bus for the app, created once, with its injection functions next to it.
export const command = createCommand<Actions>();
export const actions = command.actions;
export const { injectHandle, injectTransition } =
    createCommandInjectors(command);
