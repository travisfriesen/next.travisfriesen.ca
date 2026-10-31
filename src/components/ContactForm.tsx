import {useState, type FormEvent} from "react";
import {Panel} from "@/components/Panel";
import {Turnstile} from "@/components/Turnstile";
import {useDocumentTitle} from "@/hooks/useDocumentTitle";

type State = "idle" | "sending" | "sent" | "error";

export const ContactForm = () => {
    useDocumentTitle("Contact");
    const [state, setState] = useState<State>("idle");
    // Fields are controlled so the message survives an error.
    const [fields, setFields] = useState({name: "", email: "", message: ""});
    const set = (key: keyof typeof fields) => (value: string) => setFields((f) => ({...f, [key]: value}));

    const submit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);

        // A filled honeypot means a bot. Pretend it worked and send nothing.
        if (form.get("website")) return setState("sent");

        const endpoint = import.meta.env.VITE_CONTACT_ENDPOINT;
        if (!endpoint) return setState("error");

        setState("sending");
        try {
            const response = await fetch(endpoint, {method: "POST", body: form, headers: {Accept: "application/json"}});
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            setFields({name: "", email: "", message: ""});
            setState("sent");
        } catch {
            setState("error");
        }
    };

    return (
        <Panel file="content/contact.md">
            <h2>Send a message</h2>
            <p className="sub">It goes straight to my inbox, and I&apos;ll reply to the address you give.</p>

            <div aria-live="polite">
                {state === "sent" && (
                    <div className="result sent">
                        <h3>Message sent</h3>
                        <p>Thanks. I&apos;ll reply to the email address you gave.</p>
                        <button type="button" className="btn" onClick={() => setState("idle")}>Send another message</button>
                    </div>
                )}
                {state === "error" && (
                    <div className="result error" role="alert">
                        <h3>Message not sent</h3>
                        <p>The form couldn&apos;t reach the server. Check your connection and try again. Your message is still in the form.</p>
                        <button type="button" className="btn" onClick={() => setState("idle")}>Back to the form</button>
                    </div>
                )}
            </div>

            {(state === "idle" || state === "sending") && (
                <form className="form" onSubmit={submit} aria-busy={state === "sending"}>
                    <label className="fld" htmlFor="f-name">Name</label>
                    <input className="inp" id="f-name" name="name" type="text" required autoComplete="name"
                           value={fields.name} onChange={(e) => set("name")(e.target.value)}/>

                    <label className="fld" htmlFor="f-email">Email</label>
                    <input className="inp" id="f-email" name="email" type="email" required autoComplete="email"
                           value={fields.email} onChange={(e) => set("email")(e.target.value)}/>
                    <p className="help">Only used to reply to you.</p>

                    <label className="fld" htmlFor="f-message">Message</label>
                    <textarea className="inp" id="f-message" name="message" rows={6} required
                              value={fields.message} onChange={(e) => set("message")(e.target.value)}/>

                    <div className="honeypot" aria-hidden="true">
                        <label htmlFor="f-website">Leave this empty</label>
                        <input id="f-website" name="website" type="text" tabIndex={-1} autoComplete="off"/>
                    </div>

                    <Turnstile/>

                    <button type="submit" className="btn" disabled={state === "sending"}>
                        {state === "sending" ? "Sending..." : "Send message"}
                    </button>
                </form>
            )}
        </Panel>
    );
};
