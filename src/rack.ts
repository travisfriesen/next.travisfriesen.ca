import {groups, type Group} from "@/content";
import type {Accent} from "@/content/schemas";

export interface Device {
    id: string;
    name: string;
    role: string;
    to: string;
    accent: Accent;
    group?: Group;
}

const groupDevice = (id: Group["id"]): Device => {
    const group = groups.find((g) => g.id === id)!;
    return {id, name: id, role: `${group.servers.length} ${group.servers.length === 1 ? "server" : "servers"}`, to: `/${id}`, accent: group.accent, group};
};

/** Eight two-unit slabs fill a 16U rack, top to bottom. */
export const devices: Device[] = [
    {id: "travis", name: "travis", role: "About", to: "/", accent: "orange"},
    groupDevice("work"),
    groupDevice("education"),
    groupDevice("projects"),
    groupDevice("skills"),
    {id: "homelab", name: "homelab", role: "Infrastructure", to: "/homelab", accent: "orange"},
    {id: "posts", name: "posts", role: "Datasheets", to: "/posts", accent: "blue"},
    {id: "contact", name: "contact", role: "Send a message", to: "/contact", accent: "amber"},
];

export const RACK_UNITS = devices.length * 2;

export const sectionOf = (pathname: string) => pathname.split("/")[1] || "travis";

export const deviceFor = (pathname: string) => devices.find((d) => d.id === sectionOf(pathname));

export const unitLabel = (device: Device | undefined) => {
    if (!device) return "";
    const top = RACK_UNITS - devices.indexOf(device) * 2;
    return `Rack position U${top} to U${top - 1}`;
};
