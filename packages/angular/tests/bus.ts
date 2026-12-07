import { ApplicationRef, type Type } from "@angular/core";
import { type ComponentFixture, TestBed } from "@angular/core/testing";
import {
    type AsyncAction,
    type Command,
    createCommand,
    createCommandInjectors,
    type ScopedAsyncAction,
} from "../src/public-api";

export type Actions = {
    counter: { add: AsyncAction<number, number> };
    job: { run: AsyncAction };
    panel: { open: ScopedAsyncAction };
};

/** What a test component needs: the bus and its injection functions. */
export type Bus = { command: Command<Actions> } & ReturnType<
    typeof createCommandInjectors<Actions>
>;

let current: Bus | undefined;

/** A new bus, which the components created after it read with `bus()`. */
export function setup(): Bus {
    const command = createCommand<Actions>();
    current = { command, ...createCommandInjectors(command) };
    return current;
}

/** The bus of the running test: an app imports its functions from a module the same way. */
export function bus(): Bus {
    if (!current) throw new Error("setup() first");
    return current;
}

/** Renders a component and waits for the application to be stable. */
export async function mount<T>(
    component: Type<T>,
): Promise<ComponentFixture<T>> {
    const fixture = TestBed.createComponent(component);
    await settle();
    return fixture;
}

export async function settle(): Promise<void> {
    await Promise.resolve();
    await TestBed.inject(ApplicationRef).whenStable();
    await Promise.resolve();
}
