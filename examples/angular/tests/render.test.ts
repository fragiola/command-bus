// @vitest-environment jsdom
import type { Type } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { describe, expect, it } from "vitest";
import ConcurrencyPlayground from "../src/examples/concurrency-playground/index";
import Counter from "../src/examples/counter/index";

// Every example mounts in Angular's development mode, zoneless as the embed is (tests/setup.ts):
// the e2e suite runs a production build, which skips the development checks (a value changed
// after it was checked, an unknown element). What each example does is the shared specs' part
// (examples/shared/e2e).

const EXAMPLES: Record<string, { component: Type<unknown>; cards: number }> = {
    counter: { component: Counter, cards: 1 },
    "concurrency-playground": { component: ConcurrencyPlayground, cards: 6 },
};

describe("the examples, mounted", () => {
    it.each(Object.keys(EXAMPLES))("%s draws its cards", async (slug) => {
        const { component, cards } = EXAMPLES[
            slug
        ] as (typeof EXAMPLES)[string];
        const fixture = TestBed.createComponent(component);
        await fixture.whenStable();
        const root = fixture.nativeElement as HTMLElement;
        expect(root.querySelectorAll('[data-testid="card"]')).toHaveLength(
            cards,
        );
        fixture.destroy();
    });
});
