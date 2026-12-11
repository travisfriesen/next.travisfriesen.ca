import {useEffect, useRef, type CSSProperties} from "react";
import {Link} from "react-router";
import {ProjectsHero, WorkHero} from "@/components/MapHeroes";
import {useTheme} from "@/hooks/useTheme";
import {fmtXf, heroHeight, type Hero as HeroKey, type Xf} from "@/lib/camera";
import {useMaps} from "@/state/maps";

interface Props {
    hero: HeroKey;
    xf: Xf;
    xfTransition: string;
    content: CSSProperties;
}

const reduced = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

const HomeHero = () => (
    <div className="home-hero pad">
        <p className="eyebrow">Τ.Φ. · computer science · University of Manitoba</p>
        <h1 className="wm">Travis<br/>Friesen</h1>
        <p style={{margin: "24px 0 0", maxWidth: "30em"}}>
            I&apos;m a computer science student who builds for the web and runs a small homelab called Olympus.
            This site is where the work lives, laid out tile by tile.
        </p>
        <div style={{display: "flex", flexWrap: "wrap", gap: 20, marginTop: 36}}>
            <Link className="btn bp" to="/projects">See the work</Link>
            <Link className="btn bs" to="/blog">Read the blog</Link>
        </div>
    </div>
);

/** A window onto the one shared sky. The camera is set by the page; the page content sits on top. */
export const Hero = ({hero, xf, xfTransition, content}: Props) => {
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

    const t = theme === "light" ? "L" : "D";
    const h = heroHeight(hero, maps.vw);
    return (
        <>
            <div ref={el} className="hero" style={{height: h, transition: reduced() ? "none" : "height 560ms cubic-bezier(.2,.7,.2,1)"}}>
                <div className="sky" role="img" style={{width: 4480, height: 2624, transform: fmtXf(xf), transition: xfTransition}}
                     aria-label="A mosaic of space: nebulae in teal, violet and amber, a ringed planet at the top left and a comet far below, one canvas shared by every page.">
                    <img src={`/sky/${t}-space.png`} alt="" draggable={false}/>
                    <img className="shim" src={`/sky/${t}-shim.svg`} alt="" draggable={false}/>
                    <img className="glint" src={`/sky/${t}-stars.svg`} alt="" draggable={false}/>
                </div>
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
