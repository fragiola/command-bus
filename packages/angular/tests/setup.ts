import "@angular/compiler";
import { setupTestBed } from "@analogjs/vitest-angular/setup-testbed";
import { afterEach } from "vitest";

// zoneless, as an Angular 22 app is by default
setupTestBed({
    zoneless: true,
    errorOnUnknownElements: true,
    errorOnUnknownProperties: true,
});
afterEach(() => {
    document.body.innerHTML = "";
});
