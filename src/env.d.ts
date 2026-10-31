/// <reference types="vite/client" />

declare const __BUILD_DATE__: string;
declare const __GIT_HASH__: string;

interface ImportMetaEnv {
    readonly VITE_CONTACT_ENDPOINT?: string;
    readonly VITE_TURNSTILE_SITE_KEY?: string;
    readonly VITE_STATUS_URL?: string;
}

declare module "*.mdx" {
    import type {ComponentType} from "react";

    export const frontmatter: Record<string, unknown>;
    const Content: ComponentType<{components?: object}>;
    export default Content;
}
