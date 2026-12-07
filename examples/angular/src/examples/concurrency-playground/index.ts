import { ChangeDetectionStrategy, Component } from "@angular/core";
import type { Concurrency } from "@fragiola/command-bus-angular";
import { POLICIES } from "./policies";
import { PolicyCard } from "./policy-card";
import { styles } from "./styles";

@Component({
    selector: "example-concurrency-playground",
    imports: [PolicyCard],
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: "contents" },
    template: `
        <div [class]="styles.root">
            @for (policy of policies; track policy) {
                <example-policy-card [policy]="policy" />
            }
        </div>
    `,
})
export default class ConcurrencyPlayground {
    protected readonly styles = styles;
    protected readonly policies = Object.keys(POLICIES) as Concurrency[];
}
