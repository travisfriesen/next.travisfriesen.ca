import {useEffect, useRef, useState, type CSSProperties} from "react";
import {Routes, useLocation, type Location} from "react-router";
import {Decos} from "@/components/Decos";
import {Footer} from "@/components/Footer";
import {Hero} from "@/components/Hero";
import {MotionToggle} from "@/components/MotionToggle";
import {TopBar} from "@/components/TopBar";
import {
    freshCam, heroHeight, midXf, skyXf,
    type Hero as HeroKey, type MapKind, type Xf,
} from "@/lib/camera";
import {motionPaused} from "@/lib/motion";
import type {Ease} from "@/lib/skyRender";
import {useMaps} from "@/state/maps";
import type {ReactNode} from "react";

type Phase = "idle" | "out" | "in0" | "in1";

export const heroOf = (pathname: string): HeroKey =>
    pathname === "/" ? "home" : pathname.startsWith("/work") ? "work" : pathname.startsWith("/projects") ? "projects" : "blog";


/**
 * Owns the shared sky and the page swoop. The route shown lags the URL during a swoop:
 * content fades, the camera lifts and crosses, the page swaps, the camera lands.
 */
export const Shell = ({children}: {children: ReactNode}) => {
    const location = useLocation();
    const maps = useMaps();
    const [shown, setShown] = useState<Location>(location);
    const [phase, setPhase] = useState<Phase>("idle");
    const [seed, setSeed] = useState(() => Math.floor(Math.random() * 100000));
    const [mid, setMid] = useState<Xf | null>(null);
    const shownRef = useRef(shown);
    shownRef.current = shown;
    const timers = useRef<number[]>([]);
    const {vw, resetCams} = maps;

    const camFor = (h: HeroKey, fresh = false) => {
        const k = h === "work" || h === "projects" ? (h as MapKind) : null;
        return skyXf(h, vw, k ? (fresh ? freshCam(k, vw) : maps.cam(k)) : undefined);
    };

    useEffect(() => {
        const cur = shownRef.current;
        if (location.key === cur.key) return;
        timers.current.forEach(clearTimeout);
        const from = heroOf(cur.pathname), to = heroOf(location.pathname);
        const land = () => {
            if (!location.hash) window.scrollTo(0, 0);
            setShown(location);
            setSeed(Math.floor(Math.random() * 100000));
        };
        if (motionPaused() || from === to) {
            resetCams();
            land();
            setPhase("idle");
            return;
        }
        setMid(midXf(camFor(from), heroHeight(from, vw), camFor(to, true), heroHeight(to, vw), vw));
        setPhase("out");
        timers.current = [
            window.setTimeout(() => { resetCams(); land(); setPhase("in0"); }, 580),
            window.setTimeout(() => setPhase("in1"), 660),
            window.setTimeout(() => setPhase("idle"), 1700),
        ];
        // The swoop reads the camera once, at the moment the route changes.
    }, [location]);

    useEffect(() => () => timers.current.forEach(clearTimeout), []);

    useEffect(() => {
        if (phase !== "idle" || !shown.hash) return;
        const t = window.setTimeout(() => document.getElementById(shown.hash.slice(1))?.scrollIntoView(), 50);
        return () => clearTimeout(t);
    }, [phase, shown]);

    const hero = heroOf(shown.pathname);
    const swoop = phase !== "idle" && mid !== null;
    const xf = swoop && (phase === "out" || phase === "in0") ? mid : camFor(hero);
    const ease: Ease = motionPaused() ? {kind: "none"}
        : phase === "out" ? {kind: "bezier", ms: 560, p: [0.5, 0, 0.35, 1]}
        : phase === "in0" ? {kind: "none"}
        : phase === "in1" ? {kind: "bezier", ms: 900, p: [0.2, 0.8, 0.15, 1]}
        : maps.dragging ? {kind: "none"} : {kind: "steps", ms: 480, n: 8};

    const content: CSSProperties = phase === "out" ? {opacity: 0, transition: "opacity 260ms linear"}
        : phase === "in0" ? {opacity: 0}
        : phase === "in1" ? {opacity: 1, transition: "opacity 450ms linear 560ms"}
        : {};
    const body: CSSProperties = phase === "out" ? {opacity: 0, transition: "opacity 260ms linear"}
        : phase === "in0" ? {opacity: 0}
        : phase === "in1" ? {opacity: 1, transition: "opacity 420ms linear 700ms"}
        : {};

    return (
        <div className="site">
            <TopBar/>
            <Hero hero={hero} xf={xf} ease={ease} content={content}/>
            <div className="bodywrap" style={body}>
                <Decos seed={seed} salt={shown.pathname.length}/>
                <Routes location={shown}>{children}</Routes>
            </div>
            <Footer/>
            <MotionToggle/>
        </div>
    );
};
