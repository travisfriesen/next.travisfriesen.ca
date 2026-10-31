import {ThemeToggle} from "@/components/ThemeToggle";
import {groups, posts, homelab, profile} from "@/content";

export const App = () => (
    <main style={{padding: 28}}>
        <ThemeToggle/>
        <pre>{JSON.stringify({p: profile.data.name, g: groups.map((g) => g.servers.length), posts: posts.length, nodes: homelab.nodes.length}, null, 1)}</pre>
    </main>
);
