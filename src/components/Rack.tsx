import {useState, type FocusEvent, type KeyboardEvent} from "react";
import {useLocation} from "react-router";
import {Flyout} from "@/components/Flyout";
import {Chevron, Leds, Slab} from "@/components/Slab";
import {toggleServer, usePower} from "@/hooks/usePower";
import {useStatus} from "@/hooks/useStatus";
import {useMediaQuery} from "@/hooks/useMediaQuery";
import {RACK_UNITS, devices, sectionOf} from "@/rack";

export const Rack = () => {
    const {pathname} = useLocation();
    const compact = useMediaQuery("(max-width: 860px)");
    // Remember the path with the open flyout, so navigating closes it without an effect.
    const [open, setOpen] = useState<{id: string; path: string} | null>(null);
    const section = sectionOf(pathname);
    const {overall} = useStatus();
    const off = usePower();
    const openId = open?.path === pathname ? open.id : null;

    const close = (id: string) => setOpen((current) => (current?.id === id ? null : current));

    return (
        <nav className="rackwrap" aria-label="Rack">
            <div className="rackrow">
                <div className="units" aria-hidden="true">
                    {Array.from({length: RACK_UNITS}, (_, i) => <span key={i}>{RACK_UNITS - i}</span>)}
                </div>
                <div className="rack">
                    {devices.map((device) => {
                        const {group} = device;
                        const here = section === device.id;
                        const exact = pathname === device.to || (device.to === "/" && pathname === "/");
                        const state = !here ? undefined : group && !exact ? "kin" : "on";
                        const running = group?.servers.filter((server) => !off.has(server.path)).length;
                        const role = group ? (running === 0 ? "all offline" : `${running} ${running === 1 ? "server" : "servers"}`) : device.role;
                        const showFlyout = !!group && (compact ? here : openId === device.id);

                        return (
                            <div
                                className="bay"
                                key={device.id}
                                onMouseEnter={() => group && !compact && setOpen({id: device.id, path: pathname})}
                                onMouseLeave={() => close(device.id)}
                                onFocus={() => !compact && setOpen(group ? {id: device.id, path: pathname} : null)}
                                onBlur={(event: FocusEvent<HTMLDivElement>) => {
                                    if (!event.currentTarget.contains(event.relatedTarget)) close(device.id);
                                }}
                                onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
                                    if (event.key === "Escape") close(device.id);
                                }}
                            >
                                <Slab
                                    to={device.to}
                                    name={device.name}
                                    subtitle={role}
                                    off={off.has(device.to)}
                                    accent={device.accent}
                                    state={state}
                                    trailing={
                                        group ? <Chevron/> : device.id === "homelab" ? (
                                            <>
                                                <Leds status={overall} off={off.has(device.to)} onToggle={() => toggleServer(device.to)}/>
                                                <span className="sr-only">status: {overall}</span>
                                            </>
                                        ) : <Leds off={off.has(device.to)} onToggle={() => toggleServer(device.to)}/>
                                    }
                                />
                                {group && showFlyout && <Flyout group={group} pathname={pathname}/>}
                            </div>
                        );
                    })}
                </div>
            </div>
        </nav>
    );
};
