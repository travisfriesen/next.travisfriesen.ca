import {useMotion} from "@/hooks/useMotion";

const Glyph = ({paused}: {paused: boolean}) => (
    <svg width="16" height="16" viewBox="0 0 8 8" shapeRendering="crispEdges" aria-hidden="true" fill="currentColor">
        {paused ? <path d="M1 0h2v1h1v1h1v1h1v2H5v1H4v1H3v1H1z"/> : <path d="M1 0h2v8H1zM5 0h2v8H5z"/>}
    </svg>
);

/** Stops the sky, sprites and page transitions for anyone who needs the page to hold still. */
export const MotionToggle = () => {
    const {paused, toggle} = useMotion();
    return (
        <button type="button" className="motion" onClick={toggle} aria-pressed={paused} aria-label={paused ? "Play motion" : "Pause motion"} title={paused ? "Play motion" : "Pause motion"}>
            <Glyph paused={paused}/>
        </button>
    );
};
