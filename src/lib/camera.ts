/** One shared sky: every page is a camera position on the same 7680 x 4032 canvas. */
export interface Cam {x: number; y: number; z: number}
export interface Xf {tx: number; ty: number; z: number}
export type Hero = "home" | "work" | "projects" | "blog";
export type MapKind = "work" | "projects";

export const SKY_W = 7680;
export const SKY_H = 4032;
const OFF: Record<Hero, [number, number]> = {home: [180, 48], work: [300, 48], projects: [140, 100], blog: [180, 190]};
/** Where a map's tile grid starts on the sky, in tiles. */
export const skyOrigin = (k: MapKind) => OFF[k];
export const MAP_TILES: Record<MapKind, {W: number; H: number}> = {work: {W: 160, H: 64}, projects: {W: 192, H: 80}};

export const mapHeight = (vw: number) => Math.round(Math.max(340, Math.min(560, vw * 0.36)));
export const heroHeight = (h: Hero, vw: number) => ({home: vw < 900 ? 260 : 640, work: mapHeight(vw), projects: mapHeight(vw), blog: 220})[h];

export const world = (k: MapKind) => ({WW: MAP_TILES[k].W * 16, WH: MAP_TILES[k].H * 16});
export const fitZoom = (k: MapKind, vw: number) => {
    const {WW, WH} = world(k);
    // The work map opens pulled out a quarter past "cover", so the stars sit further apart on the sky behind it.
    return Math.ceil(Math.max(vw / WW, mapHeight(vw) / WH) * (k === "work" ? 0.75 : 1) * 16) / 16;
};
/** Zoom in whole 1/16 steps so the 16px tile pitch and 2px grout stay whole device pixels. */
const dpr = () => (typeof window === "undefined" ? 1 : window.devicePixelRatio || 1);
export const snapZ = (z: number) => Math.round(z * 16 * dpr()) / (16 * dpr());
const snap = snapZ;
export const freshCam = (k: MapKind, vw: number): Cam => {
    const {WW, WH} = world(k);
    return {x: WW / 2, y: WH / 2, z: fitZoom(k, vw)};
};

export const clampCam = (k: MapKind, vw: number, c: Cam): Cam => {
    const {WW, WH} = world(k), vh = mapHeight(vw);
    const z = Math.max(fitZoom(k, vw), Math.min(3, snap(c.z)));
    const hx = vw / (2 * z), hy = vh / (2 * z);
    return {
        z,
        x: hx * 2 >= WW ? WW / 2 : Math.max(hx, Math.min(WW - hx, c.x)),
        y: hy * 2 >= WH ? WH / 2 : Math.max(hy, Math.min(WH - hy, c.y)),
    };
};

/** Where the sky layer sits for a hero. Map heroes pass their (clamped) map camera. */
export const skyXf = (h: Hero, vw: number, map?: Cam): Xf => {
    const o = OFF[h];
    if (map) {
        const vh = mapHeight(vw);
        return {tx: vw / 2 - map.x * map.z - map.z * o[0] * 16, ty: vh / 2 - map.y * map.z - map.z * o[1] * 16, z: map.z};
    }
    if (h === "home" && vw < 900) {
        // Narrow screens: a banner centred on the ringed planet (at about 3892, 420 on the canvas), small enough to fit.
        const z = snapZ(7 / 16);
        return {tx: vw / 2 - 3892 * z, ty: heroHeight("home", vw) / 2 - 1124 * z, z};
    }
    if (h === "blog") {
        // The writing page sits well pulled back, centred on the comet and kept inside the canvas.
        const z = snapZ((vw < 700 ? 6 : 9) / 16), hh = heroHeight("blog", vw);
        const top = Math.max(0, Math.min(SKY_H - hh / z, 3094 - (hh * (vw < 700 ? 0.4 : 0.5)) / z));
        return {tx: Math.max(vw - SKY_W * z, Math.min(0, vw / 2 - 3760 * z)), ty: -top * z, z};
    }
    return {tx: vw / 2 - (o[0] + 45) * 16, ty: -o[1] * 16, z: 1};
};

/** The pulled-back camera the swoop passes through, centred between the two pages. */
export const midXf = (a: Xf, aH: number, b: Xf, bH: number, vw: number): Xf => {
    const cx = ((vw / 2 - a.tx) / a.z + (vw / 2 - b.tx) / b.z) / 2;
    const cy = ((aH / 2 - a.ty) / a.z + (bH / 2 - b.ty) / b.z) / 2;
    const z = Math.max(0.4, vw / SKY_W);
    return {
        z,
        tx: Math.max(vw - SKY_W * z, Math.min(0, vw / 2 - cx * z)),
        ty: Math.max(aH - SKY_H * z, Math.min(0, aH / 2 - cy * z)),
    };
};

export const camTransform = (vw: number, c: Cam) =>
    `translate(${Math.round(vw / 2 - c.x * c.z)}px, ${Math.round(mapHeight(vw) / 2 - c.y * c.z)}px) scale(${c.z.toFixed(4)})`;
