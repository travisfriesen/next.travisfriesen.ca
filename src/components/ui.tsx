import type {ReactNode} from "react";

export const SecHead = ({num, title, lede, id, as: H = "h2"}: {num: string; title: string; lede?: ReactNode; id: string; as?: "h1" | "h2"}) => (
    <>
        <p className="num">{num}</p>
        <H id={id} className="h2">{title}</H>
        {lede && <p className="lede">{lede}</p>}
    </>
);

export const Bullets = ({items}: {items: string[]}) => (
    <ul className="bullets">{items.map((t) => <li key={t}><span>{t}</span></li>)}</ul>
);

export const Tags = ({items}: {items: string[]}) =>
    items.length ? <div className="tags">{items.map((t) => <span className="tag" key={t}>{t}</span>)}</div> : null;
