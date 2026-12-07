import { useState } from "react";
import { actions, useHandle, useInstances } from "./command";
import { styles } from "./styles";

/** One panel is one instance of the `content` domain: same command, its own handler. */
function Panel({ id, label }: { id: string; label: string }) {
    const [content, setContent] = useState("Nothing yet");

    useHandle("content.show", (message) => setContent(message), {
        instanceId: id,
        // what `useInstances` gives to whoever lists the instances
        meta: { label },
    });

    return (
        <section data-testid="card" aria-label={label} className={styles.card}>
            <h2 className={styles.title}>{label}</h2>
            <p className={styles.content}>{content}</p>
        </section>
    );
}

export default function ScopedContent() {
    const [message, setMessage] = useState("");
    const [rightMounted, setRightMounted] = useState(true);

    // The panels mounted right now: the toolbar never keeps its own list.
    const panels = useInstances("content");

    return (
        <div className={styles.root}>
            <div data-testid="card" className={styles.card}>
                <label className={styles.field}>
                    <span className={styles.label}>Message</span>
                    <input
                        type="text"
                        className={styles.input}
                        value={message}
                        onChange={(event) => setMessage(event.target.value)}
                    />
                </label>
                <label className={styles.check}>
                    <input
                        type="checkbox"
                        checked={rightMounted}
                        onChange={(event) =>
                            setRightMounted(event.target.checked)
                        }
                    />
                    Right panel
                </label>
                <div className={styles.row}>
                    {panels.map((panel) => (
                        <button
                            key={panel.id}
                            type="button"
                            className={styles.button}
                            onClick={() =>
                                actions.content.show(message, {
                                    instanceId: panel.id,
                                })
                            }
                        >
                            Show in {panel.label}
                        </button>
                    ))}
                </div>
            </div>
            <Panel id="left" label="Left panel" />
            {rightMounted && <Panel id="right" label="Right panel" />}
        </div>
    );
}
