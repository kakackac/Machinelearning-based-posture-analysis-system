import { Routes, Route } from "react-router-dom";
import CommonLayout from "./components/layout/CommonLayout";
import Home from "./pages/Home";
import Live from "./pages/Live";
import Photo from "./pages/Photo";
import Rank from "./pages/Rank";
import Mypage from "./pages/Mypage";


import PhotoResultPage from "./pages/PhotoResult";

export default function App() {
    return (
        <Routes>
            <Route element={<CommonLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/live" element={<Live />} />
                <Route path="/photo" element={<Photo />} />

               
                <Route path="/photo/result" element={<PhotoResultPage />} />

                <Route path="/rank" element={<Rank />} />
                <Route path="/mypage" element={<Mypage />} />
            </Route>
        </Routes>
    );
}