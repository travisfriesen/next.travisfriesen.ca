import type {Xf} from "@/lib/camera";
import {motionPaused} from "@/lib/motion";

/** The shared sky as data: a palette, one palette index per tile, and the tiles that shimmer or glint. */
export interface SkyData {
    w: number;
    h: number;
    pal: string[];
    base: Uint8Array;
    shim: Int32Array;
    stars: Int32Array;
}
export interface OverlayTile {x: number; y: number; c: string}

/** How the camera gets from where it is to where it is told to go. */
export type Ease = {kind: "none"} | {kind: "bezier"; ms: number; p: [number, number, number, number]} | {kind: "steps"; ms: number; n: number};

type Moving = Exclude<Ease, {kind: "none"}>;
const cache = new Map<string, Promise<SkyData>>();
export const loadSky = (tag: "D" | "L") => {
    let p = cache.get(tag);
    if (!p) {
        p = fetch(`/sky/${tag}-sky.json`).then((r) => r.json()).then((j) => ({
            w: j.w, h: j.h, pal: j.pal,
            base: Uint8Array.from(atob(j.base), (c) => c.charCodeAt(0)),
            shim: Int32Array.from(j.shim), stars: Int32Array.from(j.stars),
        }));
        cache.set(tag, p);
    }
    return p;
};

// blink: lit for the first half of the period. twinkle: the same stepped on/off pattern the old CSS used.
const SHIM: [number, number][] = [[4.4, 0], [5.9, 1.7], [7.3, 3.1], [3.7, 2.2]];
const GLINT: [number, number][] = [[7.7, 0], [5.3, 2.9], [9.1, 5]];
const twinkleOn = (f: number) => f < 0.35 || (f >= 0.55 && f < 0.8) || f >= 0.88;
const phase = ([period, delay]: [number, number], t: number) => (((t + delay) / period) % 1 + 1) % 1;

const bezier = (x1: number, y1: number, x2: number, y2: number) => (x: number) => {
    const at = (t: number, a: number, b: number) => 3 * a * (1 - t) ** 2 * t + 3 * b * (1 - t) * t * t + t ** 3;
    let lo = 0, hi = 1, t = x;
    for (let i = 0; i < 20; i++) {
        t = (lo + hi) / 2;
        if (at(t, x1, x2) < x) lo = t; else hi = t;
    }
    return at(t, y1, y2);
};

/**
 * Paints the sky, its shimmer and the map tiles into one canvas. Every tile edge is rounded to a whole
 * device pixel from one shared camera, so the sky and the maps on top of it share the same grid at every zoom.
 */
export class SkyRenderer {
    private ctx: CanvasRenderingContext2D;
    private data: SkyData | null = null;
    private cur: Uint8Array = new Uint8Array(0);
    private strip: HTMLCanvasElement | null = null;
    private overlay: OverlayTile[] = [];
    private xf: Xf | null = null;
    private anim: {from: Xf; to: Xf; start: number; ease: Moving; fn: (x: number) => number} | null = null;
    private raf = 0;
    private lit = "";
    private dpr = 1;
    private ro: ResizeObserver | null = null;
    private timer = 0;
    private mo: MutationObserver | null = null;

    constructor(private canvas: HTMLCanvasElement) {
        this.ctx = canvas.getContext("2d", {alpha: false}) as CanvasRenderingContext2D;
        this.resize();
        if (typeof ResizeObserver === "function") {
            this.ro = new ResizeObserver(() => { this.resize(); this.draw(); });
            this.ro.observe(canvas);
        }
        this.timer = window.setInterval(() => this.tick(), 120);
        this.mo = new MutationObserver(() => this.tick());
        this.mo.observe(document.documentElement, {attributes: true, attributeFilter: ["data-motion"]});
    }

    destroy() {
        cancelAnimationFrame(this.raf);
        clearInterval(this.timer);
        this.ro?.disconnect();
        this.mo?.disconnect();
    }

    setData(d: SkyData) {
        this.data = d;
        this.lit = "";
        this.strip = null;
        this.tick();
    }

    setOverlay(tiles: OverlayTile[]) {
        this.overlay = tiles;
        this.draw();
    }

    /** Moves the camera. The first call, and any call with no easing, lands at once. */
    setXf(to: Xf, ease: Ease) {
        const from = this.current();
        const same = from && Math.abs(from.tx - to.tx) < 0.01 && Math.abs(from.ty - to.ty) < 0.01 && Math.abs(from.z - to.z) < 1e-6;
        if (!from || ease.kind === "none") {
            this.anim = null;
            this.xf = to;
            this.draw();
            return;
        }
        if (same && !this.anim) return;
        const fn = ease.kind === "bezier" ? bezier(...ease.p) : (x: number) => Math.floor(x * ease.n) / ease.n;
        this.anim = {from, to, start: performance.now(), ease, fn};
        this.xf = from;
        cancelAnimationFrame(this.raf);
        this.raf = requestAnimationFrame(this.step);
    }

    private current(): Xf | null {
        const a = this.anim;
        if (!a) return this.xf;
        const t = Math.min(1, (performance.now() - a.start) / a.ease.ms);
        const p = t >= 1 ? 1 : a.fn(t);
        return {tx: a.from.tx + (a.to.tx - a.from.tx) * p, ty: a.from.ty + (a.to.ty - a.from.ty) * p, z: a.from.z + (a.to.z - a.from.z) * p};
    }

    private step = () => {
        const a = this.anim;
        if (!a) return;
        this.xf = this.current();
        if (performance.now() - a.start >= a.ease.ms) {
            this.xf = a.to;
            this.anim = null;
        } else this.raf = requestAnimationFrame(this.step);
        this.draw();
    };

    private resize() {
        this.dpr = window.devicePixelRatio || 1;
        const w = Math.max(1, Math.round(this.canvas.clientWidth * this.dpr)), h = Math.max(1, Math.round(this.canvas.clientHeight * this.dpr));
        if (this.canvas.width !== w || this.canvas.height !== h) {
            this.canvas.width = w;
            this.canvas.height = h;
        }
    }

    /** Works out which shimmer groups are lit right now and repaints only when that changed. */
    private tick() {
        const d = this.data;
        if (!d) return;
        const paused = motionPaused(), t = performance.now() / 1000;
        const shim = SHIM.map((s) => !paused && phase(s, t) < 0.5);
        const glint = GLINT.map((g) => paused || twinkleOn(phase(g, t)));
        const key = shim.map(Number).join("") + glint.map(Number).join("");
        if (key === this.lit) return;
        this.lit = key;
        this.cur = d.base.slice();
        for (let i = 0; i < d.shim.length; i += 3) if (shim[d.shim[i + 2]]) this.cur[d.shim[i]] = d.shim[i + 1];
        for (let i = 0; i < d.stars.length; i += 3) if (glint[d.stars[i + 2]]) this.cur[d.stars[i]] = d.stars[i + 1];
        this.strip = null;
        this.draw();
    }

    draw() {
        const d = this.data, xf = this.xf, ctx = this.ctx;
        if (!d || !xf) return;
        const {width: W, height: H} = this.canvas, dpr = this.dpr;
        // s: device pixels per tile pitch. Grout is 1/8 of it, at least one pixel, and drops out when tiles get tiny.
        const s = 16 * xf.z * dpr;
        const g = s >= 4 ? Math.max(1, Math.round(s / 8)) : 0;
        const tx = Math.round(xf.tx * dpr), ty = Math.round(xf.ty * dpr);
        ctx.imageSmoothingEnabled = false;
        const x0 = Math.max(0, Math.floor(-tx / s)), x1 = Math.min(d.w, Math.ceil((W - tx) / s));
        const y0 = Math.max(0, Math.floor(-ty / s)), y1 = Math.min(d.h, Math.ceil((H - ty) / s));
        ctx.fillStyle = d.pal[0];
        ctx.fillRect(0, 0, W, H);
        if (g === 0) {
            if (!this.strip) this.strip = this.bitmap(d);
            ctx.drawImage(this.strip, 0, 0, d.w, d.h, tx, ty, d.w * s, d.h * s);
        } else {
            const xs: number[] = [];
            for (let x = x0; x <= x1; x++) xs.push(tx + Math.round(x * s));
            let last = -1;
            for (let y = y0; y < y1; y++) {
                const py = ty + Math.round(y * s) + g, ph = ty + Math.round((y + 1) * s) - py;
                for (let x = x0; x < x1; x++) {
                    const c = this.cur[y * d.w + x];
                    if (c !== last) { ctx.fillStyle = d.pal[c]; last = c; }
                    const px = xs[x - x0] + g;
                    ctx.fillRect(px, py, xs[x - x0 + 1] - px, ph);
                }
            }
        }
        for (const o of this.overlay) {
            if (o.x < x0 - 1 || o.x > x1 || o.y < y0 - 1 || o.y > y1) continue;
            const a = tx + Math.round(o.x * s) + g, b = ty + Math.round(o.y * s) + g;
            ctx.fillStyle = o.c;
            ctx.fillRect(a, b, tx + Math.round((o.x + 1) * s) - a, ty + Math.round((o.y + 1) * s) - b);
        }
    }

    /** One pixel per tile, for views so far out that the grout has gone. */
    private bitmap(d: SkyData) {
        const c = document.createElement("canvas");
        c.width = d.w; c.height = d.h;
        const cx = c.getContext("2d") as CanvasRenderingContext2D, img = cx.createImageData(d.w, d.h);
        const rgb = d.pal.map((p) => [parseInt(p.slice(1, 3), 16), parseInt(p.slice(3, 5), 16), parseInt(p.slice(5, 7), 16)]);
        for (let i = 0; i < this.cur.length; i++) {
            const v = rgb[this.cur[i]];
            img.data[i * 4] = v[0]; img.data[i * 4 + 1] = v[1]; img.data[i * 4 + 2] = v[2]; img.data[i * 4 + 3] = 255;
        }
        cx.putImageData(img, 0, 0);
        return c;
    }
}
