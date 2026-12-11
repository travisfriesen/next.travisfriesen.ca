import {useEffect, useRef, type CSSProperties} from "react";
import {Link} from "react-router";
import {ProjectsHero, WorkHero} from "@/components/MapHeroes";
import {motionPaused} from "@/lib/motion";
import {site} from "@/content/site";
import {useTheme} from "@/hooks/useTheme";
import {heroHeight, skyOrigin, type Hero as HeroKey, type Xf} from "@/lib/camera";
import {loadSky, SkyRenderer, type Ease} from "@/lib/skyRender";
import {useMaps} from "@/state/maps";

interface Props {
    hero: HeroKey;
    xf: Xf;
    ease: Ease;
    content: CSSProperties;
}


/** The home intro. Wide screens lay it over the sky; narrow ones show the sky as a banner and set it below (see .home-intro-m). */
export const HomeIntro = () => (
    <>
        <p className="eyebrow">{site.hero.eyebrow}</p>
        <h1 className="wm">Travis<br/>Friesen</h1>
        <p style={{margin: "24px 0 0", maxWidth: "30em"}}>{site.hero.intro}</p>
        <div style={{display: "flex", flexWrap: "wrap", gap: 20, marginTop: 36}}>
            <Link className="btn bp" to={site.hero.primary.to}>{site.hero.primary.label}</Link>
            <Link className="btn bs" to={site.hero.secondary.to}>{site.hero.secondary.label}</Link>
        </div>
    </>
);

const HomeHero = () => <div className="home-hero pad"><HomeIntro/></div>;

/** A window onto the one shared sky. The camera is set by the page; the page content sits on top. */
export const Hero = ({hero, xf, ease, content}: Props) => {
    const {theme} = useTheme();
    const maps = useMaps();
    const el = useRef<HTMLDivElement>(null);
    const {setVw} = maps;

    useEffect(() => {
        const node = el.current;
        if (!node || typeof ResizeObserver !== "function") return;
        const ro = new ResizeObserver(() => setVw(node.clientWidth || 1440));
        ro.observe(node);
        return () => ro.disconnect();
    }, [setVw]);

    const canvas = useRef<HTMLCanvasElement>(null);
    const sky = useRef<SkyRenderer | null>(null);
    const t = theme === "light" ? "L" : "D";
    useEffect(() => {
        const r = new SkyRenderer(canvas.current as HTMLCanvasElement);
        sky.current = r;
        return () => { r.destroy(); sky.current = null; };
    }, []);
    useEffect(() => {
        let live = true;
        loadSky(t).then((d) => { if (live) sky.current?.setData(d); });
        return () => { live = false; };
    }, [t]);
    const {overlay} = maps;
    useEffect(() => {
        const [ox, oy] = overlay ? skyOrigin(overlay.kind) : [0, 0];
        sky.current?.setOverlay(overlay ? overlay.tiles.map((p) => ({x: ox + (p.px - 2) / 16, y: oy + (p.py - 2) / 16, c: p.c})) : []);
    }, [overlay]);
    const ek = JSON.stringify(ease);
    useEffect(() => {
        sky.current?.setXf({tx: xf.tx, ty: xf.ty, z: xf.z}, JSON.parse(ek));
    }, [xf.tx, xf.ty, xf.z, ek]);
    const h = heroHeight(hero, maps.vw);
    return (
        <>
            <div ref={el} className="hero" style={{height: h, transition: motionPaused() ? "none" : "height 560ms cubic-bezier(.2,.7,.2,1)"}}>
                <canvas ref={canvas} className="sky" role="img"
                        aria-label="A mosaic of space: nebulae in teal, violet and amber, a ringed planet at the top left and a comet far below, one canvas shared by every page."/>
                <div className="hero-layer" style={{height: h, ...content}}>
                    {hero === "home" && <HomeHero/>}
                    {hero === "work" && <WorkHero/>}
                    {hero === "projects" && <ProjectsHero/>}
                </div>
            </div>
            <div className="key" aria-hidden="true"/>
        </>
    );
};
