// From Splitter (fragiola/splitter, examples/angular/tests/setup.ts), same author and licence.
import "@angular/compiler";
import { setupTestBed } from "@analogjs/vitest-angular/setup-testbed";

// The render test (tests/render.test.ts: jsdom, per file) runs zoneless, as the app does; the
// contract tests (node) only read files, and get no test bed.
if (typeof window !== "undefined") {
    setupTestBed({ zoneless: true, errorOnUnknownElements: true });
}
