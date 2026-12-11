/** One shared sky: every page is a camera position on the same 4480 x 2624 canvas. */
export interface Cam {x: number; y: number; z: number}
export interface Xf {tx: number; ty: number; z: number}
export type Hero = "home" | "work" | "projects" | "blog";
export type MapKind = "work" | "projects";

export const SKY_W = 4480;
export const SKY_H = 2624;
const OFF: Record<Hero, [number, number]> = {home: [4, 4], work: [104, 4], projects: [4, 56], blog: [104, 146]};
export const MAP_TILES: Record<MapKind, {W: number; H: number}> = {work: {W: 160, H: 64}, projects: {W: 192, H: 80}};

export const mapHeight = (vw: number) => Math.round(Math.max(340, Math.min(560, vw * 0.36)));
export const heroHeight = (h: Hero, vw: number) => ({home: 640, work: mapHeight(vw), projects: mapHeight(vw), blog: 220})[h];

export const world = (k: MapKind) => ({WW: MAP_TILES[k].W * 16, WH: MAP_TILES[k].H * 16});
export const fitZoom = (k: MapKind, vw: number) => {
    const {WW, WH} = world(k);
    return Math.max(vw / WW, mapHeight(vw) / WH);
};
export const freshCam = (k: MapKind, vw: number): Cam => {
    const {WW, WH} = world(k);
    return {x: WW / 2, y: WH / 2, z: fitZoom(k, vw)};
};

export const clampCam = (k: MapKind, vw: number, c: Cam): Cam => {
    const {WW, WH} = world(k), vh = mapHeight(vw);
    const z = Math.max(fitZoom(k, vw), Math.min(3, c.z));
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
    // Home is centred on its region; zoom in on wide screens so the sky always reaches both edges.
    const z = h === "home" ? Math.max(1, vw / 1568) : 1;
    const tx = Math.max(vw - SKY_W * z, Math.min(0, vw / 2 - (o[0] + 45) * 16 * z));
    return {tx, ty: -o[1] * 16 * z, z};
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

export const fmtXf = (c: Xf) => `translate(${c.tx.toFixed(1)}px, ${c.ty.toFixed(1)}px) scale(${c.z.toFixed(4)})`;
export const camTransform = (vw: number, c: Cam) =>
    `translate(${(vw / 2 - c.x * c.z).toFixed(1)}px, ${(mapHeight(vw) / 2 - c.y * c.z).toFixed(1)}px) scale(${c.z.toFixed(4)})`;
