import {useEffect, useRef, type CSSProperties} from "react";
import {Link} from "react-router";
import {ProjectsHero, WorkHero} from "@/components/MapHeroes";
import {motionPaused} from "@/lib/motion";
import {site} from "@/content/site";
import {useTheme} from "@/hooks/useTheme";
import {fmtXf, heroHeight, SKY_H, SKY_W, type Hero as HeroKey, type Xf} from "@/lib/camera";
import {useMaps} from "@/state/maps";

interface Props {
    hero: HeroKey;
    xf: Xf;
    xfTransition: string;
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
            <div ref={el} className="hero" style={{height: h, transition: motionPaused() ? "none" : "height 560ms cubic-bezier(.2,.7,.2,1)"}}>
                <div className="sky" role="img" style={{width: SKY_W, height: SKY_H, transform: fmtXf(xf), transition: xfTransition}}
                     aria-label="A mosaic of space: nebulae in teal, violet and amber, a ringed planet at the top left and a comet far below, one canvas shared by every page.">
                    <img src={`/sky/${t}-space.png`} alt="" draggable={false}/>
                    {[0, 1, 2, 3].map((i) => <img key={`m${i}`} className={`shim shim${i}`} src={`/sky/${t}-shim${i}.svg`} alt="" draggable={false}/>)}
                    {[0, 1, 2].map((i) => <img key={`s${i}`} className={`glint glint${i}`} src={`/sky/${t}-stars${i}.svg`} alt="" draggable={false}/>)}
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
