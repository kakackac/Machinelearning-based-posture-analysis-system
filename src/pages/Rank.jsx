import React, { useState, useEffect } from "react";
import "./Rank.css";
import { useNavigate } from "react-router-dom";
import {
  FaTrophy,
  FaClock,
  FaCamera,
  FaComments,
  FaStar,
  FaLock,
} from "react-icons/fa";
import { supabase } from "../supabase";
import starIcon from "../assets/images/icon_0_2.png";
import chatIcon from "../assets/images/icon_1_2.png";
import calendarIcon from "../assets/images/icon_1_1.png";
import cameraIcon from "../assets/images/icon_1_0.png";

async function getUserStats() {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!user) throw new Error("로그인된 사용자가 없습니다.");
  const userId = user.id;

  // 1) 조회: 0행/중복 방어
  const { data, error } = await supabase
    .from("user_record")
    .select("total_good_time, total_picture_use, consecutive_visit")
    .eq("user_id", userId)
    .limit(1)
    .maybeSingle(); // ✅ 0행이면 data=null, 2행 이상이어도 limit(1)로 1행만

  if (error) throw error;

  // 2) 없으면 지금 생성(트리거가 못 만든 경우를 대비)
  if (!data) {
    const { error: insErr } = await supabase.from("user_record").insert({
      user_id: userId, // 나머지는 DEFAULT (0, now())
    });
    if (insErr) throw insErr;
    return { total_good_time: 0, total_picture_use: 0, consecutive_visit: 0 };
  }

  // 3) 존재하면 반환
  return {
    total_good_time: data.total_good_time ?? 0,
    total_picture_use: data.total_picture_use ?? 0,
    consecutive_visit: data.consecutive_visit ?? 0,
  };
}

export default function RankPage() {
  const navigate = useNavigate();
  const [totalTime, setTotalTime] = useState(0);
  const [consecutiveUse, setConsecutiveUse] = useState(0);
  const [totalPicture, setTotalPicture] = useState(0);
  const [newAchievementItem, setNewAchievementItem] = useState(null);
  const [achievedList, setAchievedList] = useState([]);
  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const stats = await getUserStats(); // { total_good_time, total_picture_use, consecutive_visit }
        console.log(stats);
        if (!mounted) return;

        setTotalTime(stats.total_good_time ?? 0);
        setTotalPicture(stats.total_picture_use ?? 0);
        setConsecutiveUse(stats.consecutive_visit ?? 0);
      } catch (err) {
        console.error("getUserStats 실패:", err);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    // 모든 업적을 1차원 배열로 만들기
    const allItems = achievementCategories.flatMap(
      (group) => group.achievements
    );

    // 달성한 업적만 필터
    const unlockedItems = allItems.filter((item) => item.achieved);

    // "이번 렌더에서 새로 달성된 업적" 추출
    const newlyUnlocked = unlockedItems.filter(
      (item) => !achievedList.includes(item.title)
    );

    if (newlyUnlocked.length > 0) {
      setNewAchievementItem(newlyUnlocked[0]); // ✅ 아이콘 포함 객체 저장

      setTimeout(() => {
        setNewAchievementItem(null);
      }, 3000);
    }

    // 다음 비교를 위해 title 목록 저장
    setAchievedList(unlockedItems.map((item) => item.title));
  }, [totalTime, totalPicture, consecutiveUse]);

  const achievementCategories = [
    {
      category: "첫 시작",
      achievements: [
        {
          icon: <img src={starIcon} alt="star" className="badge-icon" />,
          title: "첫 시작",
          description: "첫 자세 측정 완료",
          achieved: totalTime >= 1 ? true : false,
        },
      ],
    },
    {
      category: "누적 시간",
      achievements: [
        {
          icon: <img src={starIcon} alt="good5" className="badge-icon" />,
          title: "좋은 자세 5분",
          description: "5분 동안 좋은 자세 80점 이상 유지",
          achieved: totalTime >= 300 ? true : false,
        },
        {
          icon: <img src={starIcon} alt="good10" className="badge-icon" />,
          title: "좋은 자세 10분",
          description: "10분 동안 좋은 자세 80점 이상 유지",
          achieved: totalTime >= 600 ? true : false,
        },
        {
          icon: <img src={starIcon} alt="good30" className="badge-icon" />,
          title: "좋은 자세 30분",
          description: "30분 동안 좋은 자세 80점 이상 유지",
          achieved: totalTime >= 1800 ? true : false,
        },
        {
          icon: <img src={starIcon} alt="good3h" className="badge-icon" />,
          title: "좋은 자세 3시간",
          description: "3시간 동안 좋은 자세 80점 이상 유지",
          achieved: totalTime >= 10800 ? true : false,
        },
        {
          icon: <img src={starIcon} alt="good10h" className="badge-icon" />,
          title: "좋은 자세 10시간",
          description: "10시간 동안 좋은 자세 80점 이상 유지",
          achieved: totalTime >= 36000 ? true : false,
        },
        {
          icon: <img src={starIcon} alt="good30h" className="badge-icon" />,
          title: "좋은 자세 30시간",
          description: "30시간 동안 좋은 자세 80점 이상 유지",
          achieved: totalTime >= 108000 ? true : false,
        },
      ],
    },
    {
      category: "꾸준함",
      achievements: [
        {
          icon: <img src={calendarIcon} alt="3days" className="badge-icon" />,
          title: "꾸준함의 시작",
          description: "3일 연속 자세 교정",
          achieved: consecutiveUse >= 3 ? true : false,
        },
        {
          icon: <img src={calendarIcon} alt="7days" className="badge-icon" />,
          title: "꾸준함",
          description: "7일 연속 자세 교정",
          achieved: consecutiveUse >= 7 ? true : false,
        },
        {
          icon: <img src={calendarIcon} alt="15days" className="badge-icon" />,
          title: "한결같음",
          description: "보름 연속 자세 교정",
          achieved: consecutiveUse >= 15 ? true : false,
        },
        {
          icon: <img src={calendarIcon} alt="30days" className="badge-icon" />,
          title: "교정 루틴 시작",
          description: "한달 연속 자세 교정",
          achieved: consecutiveUse >= 30 ? true : false,
        },
        {
          icon: <img src={calendarIcon} alt="90days" className="badge-icon" />,
          title: "교정 루틴 완성",
          description: "3개월 연속 자세 교정",
          achieved: consecutiveUse >= 90 ? true : false,
        },
      ],
    },

    {
      category: "사진 분석",
      achievements: [
        {
          icon: <img src={cameraIcon} alt="photo1" className="badge-icon" />,
          title: "첫 사진",
          description: "사진 분석 1회 달성",
          achieved: totalPicture >= 1 ? true : false,
        },
        {
          icon: <img src={cameraIcon} alt="photo10" className="badge-icon" />,
          title: "사진 분석 10회",
          description: "사진 분석 10회 달성",
          achieved: totalPicture >= 10 ? true : false,
        },
        {
          icon: <img src={cameraIcon} alt="photo130" className="badge-icon" />,
          title: "사진 분석 고수",
          description: "사진 분석 30회 이상",
          achieved: totalPicture >= 30 ? true : false,
        },
        {
          icon: <img src={cameraIcon} alt="photo50" className="badge-icon" />,
          title: "사진 분석왕",
          description: "사진 분석 50회 이상",
          achieved: totalPicture >= 50 ? true : false,
        },
      ],
    },
    {
      category: "리포트 & 챗봇 관련",
      achievements: [
        {
          icon: <FaTrophy />,
          title: "첫 감상",
          description: "첫 리포트 확인",
          achieved: false,
        },
        {
          icon: <img src={cameraIcon} alt="photo50" className="badge-icon" />,
          title: "첫 채팅",
          description: "챗봇과의 첫 대화",
          achieved: false,
        },
      ],
    },
  ];

  return (
    <div className="rank-container">
      {/* 상단 배너 */}
      <section className="challenge-banner">
        <div className="banner-icon">
          <FaTrophy size={50} color="#f5b025" />
        </div>
        <div className="banner-content">
          <h1>바른 자세, 게임처럼 즐겨보세요</h1>
          <ul>
            <li>✓ 주간 챌린지 달성 시 칭호 해금</li>
            <li>✓ 내 기록으로 레벨업 리포트 제공</li>
            <li>✓ 삐뚤어지면 즉시 경고! 자세 게이지 -5</li>
          </ul>
          <button
            className="challenge-button"
            onClick={() => navigate("/live")}
          >
            챌린지 시작하기
          </button>
        </div>
      </section>

      {/* ✅ 카테고리별 업적 */}
      <section className="achievements-section">
        <h2>배지 달성 현황</h2>
        <div className="achievements-grid">
          {achievementCategories
            .flatMap((group) => group.achievements)
            .map((item, i) => (
              <div
                key={i}
                className={`achievement-card ${
                  item.achieved ? "achieved" : "locked"
                }`}
              >
                <div className="card-header">
                  <div className="card-icon">
                    {item.achieved ? item.icon : <FaLock />}
                  </div>
                  <h4>{item.title}</h4>
                </div>
                <p className="card-description">{item.description}</p>
              </div>
            ))}
        </div>
      </section>
      {newAchievementItem && (
        <div className="achievement-popup">
          <div className="popup-icon">{newAchievementItem.icon}</div>
          <div className="popup-text">
            <strong>{newAchievementItem.title}</strong> 업적 달성!
            <div className="popup-desc">{newAchievementItem.description}</div>
          </div>
        </div>
      )}
    </div>
  );
}
