import {BrowserRouter, Route, Routes} from "react-router";
import {Layout} from "@/components/Layout";
import {AboutPage} from "@/pages/AboutPage";
import {NotFoundPage} from "@/pages/NotFoundPage";

export const App = () => (
    <BrowserRouter>
        <Routes>
            <Route element={<Layout/>}>
                <Route index element={<AboutPage/>}/>
                <Route path="*" element={<NotFoundPage/>}/>
            </Route>
        </Routes>
    </BrowserRouter>
);
