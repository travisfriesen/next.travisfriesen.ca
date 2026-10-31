import {useTheme} from "@/hooks/useTheme";

export const ThemeToggle = () => {
    const {theme, toggle} = useTheme();

    return (
        <button type="button" className="lnk" onClick={toggle} aria-pressed={theme === "dark"}>
            <span className="swatch" aria-hidden="true"/>
            Dark theme
        </button>
    );
};
