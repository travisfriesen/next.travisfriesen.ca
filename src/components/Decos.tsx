import {useEffect, useMemo} from "react";
import {useTheme} from "@/hooks/useTheme";
import {makeDecos, makePatches, maskImage, type Rect} from "@/lib/sprites";
import {setLaunched, useLaunched} from "@/state/launch";

const Pixels = ({rects}: {rects: Rect[]}) => <>{rects.map((r) => <rect key={`${r.x},${r.y}`} x={r.x} y={r.y} width={3.5} height={3.5} fill={r.c}/>)}</>;

/** Margin sprites and dither patches. They change on every page visit; the rocket is clickable. */
export const Decos = ({seed, salt}: {seed: number; salt: number}) => {
    const {theme} = useTheme();
    const launched = useLaunched();
    const decos = useMemo(() => makeDecos(seed, salt, theme), [seed, salt, theme]);
    const patches = useMemo(() => makePatches(seed, salt), [seed, salt]);
    useEffect(() => setLaunched(false), [seed]);

    return (
        <>
            <div className="patches" aria-hidden="true">
                {patches.map((p, i) => (
                    <div key={i} className={p.mask === null ? "tile" : undefined}
                         style={{position: "absolute", left: p.left, top: p.top, width: p.w, height: p.h, backgroundColor: p.bg,
                             ...(p.mask === null ? {} : {WebkitMask: `${maskImage(p.mask)} 0 0/64px 64px`, mask: `${maskImage(p.mask)} 0 0/64px 64px`})}}/>
                ))}
            </div>
            <div className="decos">
                {decos.map((d, i) => {
                    const side = d.left ? {left: "max(8px, calc(50% - 712px))"} : {right: "max(8px, calc(50% - 712px))"};
                    const art = (
                        <svg width="48" height="48" viewBox="0 0 48 48" shapeRendering="crispEdges" aria-hidden="true"
                             style={{transform: d.flip ? "scaleX(-1)" : undefined}}>
                            <Pixels rects={d.solid}/><g className="flick"><Pixels rects={d.flick}/></g>
                        </svg>
                    );
                    return d.rocket ? (
                        <button key={i} type="button" className={launched ? "launch" : undefined} onClick={() => setLaunched(true)}
                                aria-label="Launch the rocket"
                                style={{position: "absolute", ...side, top: d.top, width: 48, height: 48, padding: 0, border: 0, background: "transparent", cursor: "pointer", pointerEvents: "auto"}}>
                            {art}
                        </button>
                    ) : (
                        <div key={i} className={d.anim} aria-hidden="true" style={{position: "absolute", ...side, top: d.top, width: 48, height: 48}}>{art}</div>
                    );
                })}
            </div>
        </>
    );
};
