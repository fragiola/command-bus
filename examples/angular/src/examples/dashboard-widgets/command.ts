import {
    createCommand,
    createCommandInjectors,
    type ScopedAsyncAction,
    type SyncAction,
} from "@fragiola/command-bus-angular";

export interface Actions {
    widget: {
        /**
         * A scoped action: one handler per widget, and every call names its widget with
         * `instanceId`. The lane, the transition and `cancel` are per instance too.
         */
        refresh: ScopedAsyncAction;
    };
    dashboard: {
        /** Puts the widget of a metric on the dashboard, or takes it off. */
        add: SyncAction<string>;
        remove: SyncAction<string>;
    };
}

// One bus for the app, created once, with its injection functions next to it.
export const command = createCommand<Actions>();
export const actions = command.actions;
export const { injectHandle, injectTransition, injectInstances } =
    createCommandInjectors(command);
