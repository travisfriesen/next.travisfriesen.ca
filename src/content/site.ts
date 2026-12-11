import {z} from "zod";
import siteJson from "../../content/site.json";

const cta = z.object({label: z.string(), to: z.string()});
const page = z.object({title: z.string(), lede: z.string(), alt: z.string().optional()});

const siteSchema = z.object({
    hero: z.object({eyebrow: z.string(), intro: z.string(), primary: cta, secondary: cta}),
    about: z.object({
        title: z.string(),
        cards: z.array(z.object({
            label: z.string(), title: z.string(), text: z.string(),
            link: z.object({label: z.string(), href: z.string()}).optional(),
        })),
    }),
    selected: z.object({title: z.string(), lede: z.string(), linkLabel: z.string()}),
    toolkit: page.omit({alt: true}),
    path: z.object({
        title: z.string(), lede: z.string(), linkLabel: z.string(),
        stops: z.array(z.object({when: z.string(), name: z.string(), what: z.string()})).min(1),
    }),
    contact: page.omit({alt: true}),
    pages: z.object({work: page, projects: page, blog: page}),
});

export const site = siteSchema.parse(siteJson);
