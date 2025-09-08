import { Routes, Route } from "react-router-dom";
import CommonLayout from "./components/layout/CommonLayout";
import Home from "./pages/Home";
import Live from "./pages/Live";
import Photo from "./pages/Photo";
import Rank from "./pages/Rank";
import Report from "./pages/Report";
import Chatbot from "./pages/Chatbot";
import PhotoResult from "./pages/PhotoResult";
import Test from "./pages/Test";
import Mypage from "./pages/Mypage/Mypage";
import EditProfile from "./pages/Mypage/EditProfile";
import BodyInfo from "./pages/Mypage/BodyInfo";
import NotificationSettings from "./pages/Mypage/NotificationSettings";
import PhotoManagement from "./pages/Mypage/PhotoManagement";
import Support from "./pages/Mypage/Support";
import SessionResult from "./pages/SessionResult";

import SessionResultList from "./pages/SessionResultList";

export default function App() {
  return (
    <Routes>
      <Route element={<CommonLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/test" element={<Test />} />
        <Route path="/live" element={<Live />} />
        <Route path="/session/:sessionId" element={<SessionResult />} />
        <Route path="/session-list" element={<SessionResultList />} />
        <Route path="/photo" element={<Photo />} />
        <Route path="/report" element={<SessionResultList />} />
        <Route path="/chatbot" element={<Chatbot />} />
        <Route path="/photo/result" element={<PhotoResult />} />
        <Route path="/rank" element={<Rank />} />
        <Route path="/mypage" element={<Mypage />} />
        <Route path="/mypage/edit-profile" element={<EditProfile />} />
        <Route path="/mypage/body-info" element={<BodyInfo />} />
        <Route
          path="/mypage/notifications"
          element={<NotificationSettings />}
        />
        <Route path="/mypage/photos" element={<PhotoManagement />} />
        <Route path="/mypage/support" element={<Support />} />
      </Route>
    </Routes>
  );
}
