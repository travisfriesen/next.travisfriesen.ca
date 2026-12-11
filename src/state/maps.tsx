import {createContext, useCallback, useContext, useMemo, useState, type ReactNode} from "react";
import {clampCam, freshCam, mapHeight, type Cam, type MapKind} from "@/lib/camera";
import type {Box, Tile} from "@/lib/tiles";

interface Slot {cam: Cam | null; sel: string | null; filter: string}
const blank = (): Slot => ({cam: null, sel: null, filter: "all"});

interface MapsApi {
    vw: number;
    setVw: (vw: number) => void;
    overlay: {kind: MapKind; tiles: Tile[]} | null;
    setOverlay: (o: {kind: MapKind; tiles: Tile[]} | null) => void;
    dragging: boolean;
    setDragging: (d: boolean) => void;
    cam: (k: MapKind) => Cam;
    setCam: (k: MapKind, c: Cam) => void;
    sel: (k: MapKind) => string | null;
    filter: (k: MapKind) => string;
    patch: (k: MapKind, p: Partial<Slot>) => void;
    focusAt: (k: MapKind, px: number, py: number, z: number) => void;
    frameBox: (k: MapKind, b: Box) => void;
    reset: (k: MapKind) => void;
    resetCams: () => void;
}

const Ctx = createContext<MapsApi | null>(null);

export const MapsProvider = ({children}: {children: ReactNode}) => {
    const [vw, setVw] = useState(() => (typeof window === "undefined" ? 1440 : window.innerWidth));
    const [slots, setSlots] = useState<Record<MapKind, Slot>>({work: blank(), projects: blank()});
    const [dragging, setDragging] = useState(false);
    const [overlay, setOverlay] = useState<{kind: MapKind; tiles: Tile[]} | null>(null);

    const cam = useCallback((k: MapKind) => clampCam(k, vw, slots[k].cam ?? freshCam(k, vw)), [vw, slots]);
    const patch = useCallback((k: MapKind, p: Partial<Slot>) => setSlots((s) => ({...s, [k]: {...s[k], ...p}})), []);
    const setCam = useCallback((k: MapKind, c: Cam) => patch(k, {cam: clampCam(k, vw, c)}), [patch, vw]);

    const api = useMemo<MapsApi>(() => ({
        vw, setVw, dragging, setDragging, overlay, setOverlay, cam, setCam, patch,
        sel: (k) => slots[k].sel,
        filter: (k) => slots[k].filter,
        focusAt: (k, x, y, z) => setCam(k, {x, y, z}),
        frameBox: (k, b) => {
            const z = Math.min(1.5, Math.min(vw / ((b.x1 - b.x0) * 16), mapHeight(vw) / ((b.y1 - b.y0) * 16)));
            setCam(k, {x: ((b.x0 + b.x1) / 2) * 16, y: ((b.y0 + b.y1) / 2) * 16, z});
        },
        reset: (k) => patch(k, {cam: clampCam(k, vw, freshCam(k, vw)), filter: "all"}),
        resetCams: () => setSlots((s) => ({work: {...s.work, cam: null}, projects: {...s.projects, cam: null}})),
    }), [vw, dragging, overlay, cam, setCam, patch, slots]);

    return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
};

export const useMaps = () => {
    const ctx = useContext(Ctx);
    if (!ctx) throw new Error("useMaps must be used inside MapsProvider");
    return ctx;
};
