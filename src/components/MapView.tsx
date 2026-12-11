import {useEffect, useRef, type KeyboardEvent, type PointerEvent} from "react";
import {camTransform, fitZoom, world, type MapKind} from "@/lib/camera";
import type {Tile} from "@/lib/tiles";
import {motionPaused} from "@/lib/motion";
import {useMaps} from "@/state/maps";

export interface Pin {id: string; lx: number; ly: number; label: string; aria: string; selected: boolean; onPick: () => void;
    callout?: {meta: string; links: {label: string; href: string}[]}}
export interface MapLabel {key: string; name: string; lx: number; ly: number; aria?: string; onPick?: () => void}

interface Props {
    kind: MapKind;
    id: string;
    tiles: Tile[];
    pins: Pin[];
    labels: MapLabel[];
    num: string;
    title: string;
    lede: string;
    ariaLabel: string;
}


/** Tiles are painted into a 1:1 bitmap and scaled with the same nearest-neighbour sampling as the sky image,
 *  so the map's grid and the sky's grid land on the same device pixels at every zoom. */
const TileCanvas = ({tiles, width, height}: {tiles: Tile[]; width: number; height: number}) => {
    const ref = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
        const ctx = ref.current?.getContext("2d");
        if (!ctx) return;
        ctx.clearRect(0, 0, width, height);
        for (const t of tiles) {
            ctx.fillStyle = t.c;
            ctx.fillRect(t.px, t.py, 14, 14);
        }
    }, [tiles, width, height]);
    return <canvas ref={ref} aria-hidden="true" width={width} height={height}
                   style={{position: "absolute", left: 0, top: 0, width, height, imageRendering: "pixelated"}}/>;
};

/** A pannable, zoomable tile map. Its camera lives in MapsProvider so the sky behind it can follow. */
export const MapView = ({kind, id, tiles, pins, labels, num, title, lede, ariaLabel}: Props) => {
    const maps = useMaps();
    const {vw} = maps;
    const cam = maps.cam(kind);
    const {WW, WH} = world(kind);
    const drag = useRef<{x: number; y: number; cam: typeof cam; moved: boolean} | null>(null);
    const inv = (1 / cam.z).toFixed(4);
    const zoomed = cam.z > fitZoom(kind, vw) * 1.08;

    const onDown = (e: PointerEvent<HTMLDivElement>) => {
        if (e.button !== 0) return;
        drag.current = {x: e.clientX, y: e.clientY, cam, moved: false};
    };
    const onMove = (e: PointerEvent<HTMLDivElement>) => {
        const d = drag.current;
        if (!d) return;
        const dx = e.clientX - d.x, dy = e.clientY - d.y;
        if (!d.moved && Math.hypot(dx, dy) < 6) return;
        if (!d.moved) {
            d.moved = true;
            maps.setDragging(true);
            e.currentTarget.setPointerCapture(e.pointerId);
        }
        maps.setCam(kind, {x: d.cam.x - dx / d.cam.z, y: d.cam.y - dy / d.cam.z, z: d.cam.z});
    };
    const onUp = () => {
        drag.current = null;
        if (maps.dragging) maps.setDragging(false);
    };
    const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
        if (e.key === "Escape" || e.key === "Home" || e.key === "0") {
            e.preventDefault();
            return maps.reset(kind);
        }
        const step = 120 / cam.z;
        const moves: Record<string, [number, number, number]> = {
            ArrowLeft: [-step, 0, 1], ArrowRight: [step, 0, 1], ArrowUp: [0, -step, 1], ArrowDown: [0, step, 1],
            "+": [0, 0, 1.25], "=": [0, 0, 1.25], "-": [0, 0, 0.8],
        };
        const m = moves[e.key];
        if (!m) return;
        e.preventDefault();
        maps.setCam(kind, {x: cam.x + m[0], y: cam.y + m[1], z: cam.z * m[2]});
    };
    const zoom = (f: number) => () => maps.setCam(kind, {...cam, z: cam.z * f});
    const transition = maps.dragging || motionPaused() ? "none" : "transform 480ms steps(8, end)";

    return (
        <>
            <div id={id} className="mapvp" tabIndex={0} role="application"
                 aria-label={`${ariaLabel} Drag to move around. Arrow keys pan, plus and minus zoom, Escape zooms out.`}
                 onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onKeyDown={onKey}>
                <div className="mapworld" style={{width: WW, height: WH, transform: camTransform(vw, cam), transition}}>
                    <TileCanvas tiles={tiles} width={WW} height={WH}/>
                    {labels.map((l) => l.onPick ? (
                        <button key={l.key} type="button" className="maplabel" aria-label={l.aria} onClick={l.onPick}
                                style={{left: l.lx, top: l.ly, transform: `scale(${inv})`}}>{l.name}</button>
                    ) : (
                        <span key={l.key} aria-hidden="true" className="maplabel" style={{left: l.lx, top: l.ly, transform: `scale(${inv})`, pointerEvents: "none"}}>{l.name}</span>
                    ))}
                    {pins.map((p) => (
                        <span key={p.id}>
                            <button type="button" className="pin" onClick={p.onPick} aria-pressed={p.selected} aria-label={p.aria}
                                    style={{left: p.lx, top: p.ly, width: 52 / cam.z, height: 52 / cam.z,
                                        boxShadow: p.selected ? `inset 0 0 0 ${(3 / cam.z).toFixed(2)}px var(--gold)` : undefined}}/>
                            <span className="pinlabel" aria-hidden="true"
                                  style={{left: p.lx, top: p.ly, color: p.selected ? "var(--gold)" : "var(--ink)",
                                      transform: `translate(-50%, 0) scale(${inv}) translateY(30px)`}}>{p.label}</span>
                            {p.selected && p.callout && (
                                <span className="callout" style={{left: p.lx, top: p.ly, transform: `translate(-50%, 0) scale(${inv}) translateY(66px)`}}
                                      onPointerDown={(e) => e.stopPropagation()}>
                                    <span className="mute">{p.callout.meta}</span>
                                    {p.callout.links.map((l) => <a key={l.href} href={l.href} target="_blank" rel="noreferrer">{l.label}</a>)}
                                </span>
                            )}
                        </span>
                    ))}
                </div>
            </div>
            <div className="maptitle">
                <p className="num">{num}</p>
                <h1>{title}</h1>
                <p>{lede}</p>
            </div>
            <div className="mapctl">
                {zoomed && <button type="button" className="btn bp" onClick={() => maps.reset(kind)}>Zoom out (Esc)</button>}
                <button type="button" className="chip" aria-label="Zoom out" onClick={zoom(0.74)}>−</button>
                <button type="button" className="chip" aria-label="Zoom in" onClick={zoom(1.35)}>+</button>
            </div>
        </>
    );
};

