import type {ChangelogEntry} from "@/content/schemas";

const TAGGED: ChangelogEntry["kind"][] = ["incident", "counter", "planned", "redacted"];

export const Changelog = ({entries}: { entries: ChangelogEntry[] }) => {
    if (entries.length === 0) return null;

    return (
        <section aria-labelledby="changelog-heading">
            <h3 id="changelog-heading">Changelog</h3>
            <ol className="changelog">
                {entries.map((entry) => (
                    <li key={`${entry.date}-${entry.subject}`} className={entry.kind}>
                        <h4>
                            {entry.subject}
                            {TAGGED.includes(entry.kind) && <span className="tag">{entry.kind}</span>}
                        </h4>
                        <p className="when">{entry.date}</p>
                        {entry.body && <p className="what">{entry.body}</p>}
                    </li>
                ))}
            </ol>
        </section>
    );
};
