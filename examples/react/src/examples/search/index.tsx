import { isAborted } from "@fragiola/command-bus-react";
import { useState } from "react";
import { findFruits } from "../_kit/fruits";
import { sleep } from "../_kit/sleep";
import { actions, useHandle, useTransition } from "./command";
import { styles } from "./styles";

export default function Search() {
    const [term, setTerm] = useState("");
    const [results, setResults] = useState<string[]>([]);
    const [requests, setRequests] = useState(0);
    const [superseded, setSuperseded] = useState(0);

    // executing from the first keystroke: the time spent debounced counts
    const searching = useTransition(["search.run"]);

    // Runs 250 ms after the last keystroke, and a new run aborts the one in flight.
    useHandle(
        "search.run",
        async (wanted, { signal }) => {
            setRequests((count) => count + 1);
            // a real handler passes the signal to fetch
            await sleep(600, signal);
            return findFruits(wanted);
        },
        { debounce: 250, concurrency: "latest" },
    );

    function search(wanted: string) {
        setTerm(wanted);

        actions.search.run(wanted).then(setResults, (error) => {
            // a superseded call rejects: its results never render
            if (!isAborted(error)) throw error;
            setSuperseded((count) => count + 1);
        });
    }

    return (
        <div className={styles.root}>
            <section data-testid="card" className={styles.card}>
                <label className={styles.field}>
                    <span className={styles.label}>Search fruit</span>
                    <input
                        type="search"
                        className={styles.input}
                        value={term}
                        onChange={(event) => search(event.target.value)}
                    />
                </label>
                <ul
                    aria-label="Results"
                    aria-busy={searching}
                    className={styles.results}
                >
                    {results.map((fruit) => (
                        <li key={fruit}>{fruit}</li>
                    ))}
                </ul>
                <div className={styles.stats}>
                    <span>
                        Requests:{" "}
                        <output aria-label="Requests">{requests}</output>
                    </span>
                    <span>
                        Superseded:{" "}
                        <output aria-label="Superseded">{superseded}</output>
                    </span>
                </div>
            </section>
        </div>
    );
}
