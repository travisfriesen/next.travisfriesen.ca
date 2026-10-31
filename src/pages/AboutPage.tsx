import {Panel} from "@/components/Panel";
import {mdxComponents} from "@/components/mdx";
import {profile} from "@/content";
import {useDocumentTitle} from "@/hooks/useDocumentTitle";

export const AboutPage = () => {
    useDocumentTitle();
    const {data, Body} = profile;

    return (
        <Panel file="content/profile.mdx">
            <div className="about-head">
                <img className="portrait" src="/travis.jpg" width={150} height={150}
                     alt="Travis, giving a thumbs up on a footbridge at dusk"/>
                <h1>{data.name}</h1>
            </div>
            <div className="prose"><Body components={mdxComponents}/></div>
            <p className="sub meta-line">
                Every unit in the rack is a server. Hover over work, education, projects or skills to see what&apos;s inside.
            </p>
        </Panel>
    );
};
