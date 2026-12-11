import {BrowserRouter, Navigate, Route, useParams} from "react-router";
import {Shell} from "@/components/Shell";
import {BlogPage} from "@/pages/BlogPage";
import {HomePage} from "@/pages/HomePage";
import {NotFoundPage} from "@/pages/NotFoundPage";
import {PostPage} from "@/pages/PostPage";
import {ProjectsPage} from "@/pages/ProjectsPage";
import {WorkPage} from "@/pages/WorkPage";
import {MapsProvider} from "@/state/maps";

const OldPost = () => <Navigate to={`/blog/${useParams().id ?? ""}`} replace/>;

export const App = () => (
    <BrowserRouter>
        <MapsProvider>
            <Shell>
                <Route index element={<HomePage/>}/>
                <Route path="work" element={<WorkPage/>}/>
                <Route path="projects" element={<ProjectsPage/>}/>
                <Route path="blog" element={<BlogPage/>}/>
                <Route path="blog/:id" element={<PostPage/>}/>
                <Route path="posts" element={<Navigate to="/blog" replace/>}/>
                <Route path="posts/:id" element={<OldPost/>}/>
                <Route path="*" element={<NotFoundPage/>}/>
            </Shell>
        </MapsProvider>
    </BrowserRouter>
);
