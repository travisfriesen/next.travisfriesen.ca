import {BrowserRouter, Route, Routes} from "react-router";
import {ContactForm} from "@/components/ContactForm";
import {Layout} from "@/components/Layout";
import {AboutPage} from "@/pages/AboutPage";
import {GroupPage} from "@/pages/GroupPage";
import {PostArticle} from "@/components/PostArticle";
import {PostIndex} from "@/components/PostIndex";
import {HomelabPage} from "@/pages/HomelabPage";
import {NotFoundPage} from "@/pages/NotFoundPage";
import {ProjectPage, SkillPage, WorkPage} from "@/pages/ServerPage";

export const App = () => (
    <BrowserRouter>
        <Routes>
            <Route element={<Layout/>}>
                <Route index element={<AboutPage/>}/>
                <Route path="work" element={<GroupPage id="work"/>}/>
                <Route path="work/:slug" element={<WorkPage kind="work"/>}/>
                <Route path="education" element={<GroupPage id="education"/>}/>
                <Route path="education/:slug" element={<WorkPage kind="education"/>}/>
                <Route path="projects" element={<GroupPage id="projects"/>}/>
                <Route path="projects/:slug" element={<ProjectPage/>}/>
                <Route path="skills" element={<GroupPage id="skills"/>}/>
                <Route path="skills/:slug" element={<SkillPage/>}/>
                <Route path="homelab" element={<HomelabPage/>}/>
                <Route path="posts" element={<PostIndex/>}/>
                <Route path="posts/:id" element={<PostArticle/>}/>
                <Route path="contact" element={<ContactForm/>}/>
                <Route path="*" element={<NotFoundPage/>}/>
            </Route>
        </Routes>
    </BrowserRouter>
);
