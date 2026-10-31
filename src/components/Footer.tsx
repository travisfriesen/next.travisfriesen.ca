import {profile} from "@/content";

export const Footer = () => (
    <div className="footwrap"><footer className="foot">
        <div className="mark">{__GIT_HASH__}</div>
        <div className="grow">Deployed {__BUILD_DATE__}, straight from the repo that holds every page of this site.</div>
        <div>&copy; {__BUILD_DATE__.slice(0, 4)} {profile.data.name}</div>
    </footer></div>
);
