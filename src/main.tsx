import {StrictMode} from "react";
import {createRoot} from "react-dom/client";
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "@/styles/tokens.css";
import "@/styles/base.css";
import "@/styles/ui.css";
import "@/styles/rack.css";
import "@/styles/panel.css";
import "@/styles/changelog.css";
import "@/styles/posts.css";
import "@/styles/form.css";
import "@/styles/topology.css";
import "@/styles/terminal.css";
import {App} from "@/App";

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <App/>
    </StrictMode>,
);
