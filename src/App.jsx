// src/App.jsx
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
import ProtectedRoute from "./routes/ProtectedRoute";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";

export default function App() {
  return (
    <Routes>
      <Route element={<CommonLayout />}>
        <Route path="/" element={<Home />} />
        {/* <Route path="/test" element={<Test />} /> */}

        {/* ✅ 로그인 필요: 로그아웃하면 접근 불가 */}
        <Route
          path="/live"
          element={
            <ProtectedRoute>
              <Test />
            </ProtectedRoute>
          }
        />
        <Route
          path="/test"
          element={
            <ProtectedRoute>
              <Live />
            </ProtectedRoute>
          }
        />
        <Route
          path="/photo"
          element={
            <ProtectedRoute>
              <Photo />
            </ProtectedRoute>
          }
        />
        <Route
          path="/report"
          element={
            <ProtectedRoute>
              <Report />
            </ProtectedRoute>
          }
        />
        <Route
          path="/chatbot"
          element={
            <ProtectedRoute>
              <Chatbot />
            </ProtectedRoute>
          }
        />
        <Route
          path="/rank"
          element={
            <ProtectedRoute>
              <Rank />
            </ProtectedRoute>
          }
        />

        {/* 그 외 페이지 */}
        <Route path="/session/:sessionId" element={<SessionResult />} />
        <Route path="/session" element={<SessionResultList />} />
        <Route path="/photo/result" element={<PhotoResult />} />

        {/* 인증/계정 */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot" element={<ForgotPassword />} />

        {/* 마이페이지 묶음 보호 */}
        <Route
          path="/mypage"
          element={
            <ProtectedRoute>
              <Mypage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/mypage/edit-profile"
          element={
            <ProtectedRoute>
              <EditProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/mypage/body-info"
          element={
            <ProtectedRoute>
              <BodyInfo />
            </ProtectedRoute>
          }
        />
        <Route
          path="/mypage/notifications"
          element={
            <ProtectedRoute>
              <NotificationSettings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/mypage/photos"
          element={
            <ProtectedRoute>
              <PhotoManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/mypage/support"
          element={
            <ProtectedRoute>
              <Support />
            </ProtectedRoute>
          }
        />
      </Route>
    </Routes>
  );
}
