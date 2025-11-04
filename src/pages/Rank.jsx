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

  useEffect(() => {
    (async () => {
      try {
        const stats = await getUserStats();
        setConsecutiveUse(stats.consecutive_visit);
        setTotalPicture(stats.total_picture_use);
        setTotalTime(stats.total_good_time);
        console.log("유저 통계:", stats);
      } catch (err) {
        console.error("에러 발생:", err.message);
      }
    })();
  }, []);

  const achievementCategories = [
    {
      category: "첫 시작",
      achievements: [
        {
          icon: <FaStar />,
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
          icon: <FaTrophy />,
          title: "좋은 자세 5분",
          description: "5분 동안 좋은 자세 80점 이상 유지",
          achieved: totalTime >= 300 ? true : false,
        },
        {
          icon: <FaTrophy />,
          title: "좋은 자세 10분",
          description: "10분 동안 좋은 자세 80점 이상 유지",
          achieved: totalTime >= 600 ? true : false,
        },
        {
          icon: <FaTrophy />,
          title: "좋은 자세 30분",
          description: "30분 동안 좋은 자세 80점 이상 유지",
          achieved: totalTime >= 1800 ? true : false,
        },
        {
          icon: <FaTrophy />,
          title: "좋은 자세 3시간",
          description: "3시간 동안 좋은 자세 80점 이상 유지",
          achieved: totalTime >= 10800 ? true : false,
        },
        {
          icon: <FaTrophy />,
          title: "좋은 자세 10시간",
          description: "10시간 동안 좋은 자세 80점 이상 유지",
          achieved: totalTime >= 36000 ? true : false,
        },
        {
          icon: <FaTrophy />,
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
          icon: <FaClock />,
          title: "꾸준함의 시작",
          description: "3일 연속 자세 교정",
          achieved: consecutiveUse >= 3 ? true : false,
        },
        {
          icon: <FaClock />,
          title: "꾸준함",
          description: "7일 연속 자세 교정",
          achieved: consecutiveUse >= 7 ? true : false,
        },
        {
          icon: <FaClock />,
          title: "한결같음",
          description: "보름 연속 자세 교정",
          achieved: consecutiveUse >= 15 ? true : false,
        },
        {
          icon: <FaClock />,
          title: "교정 루틴 시작",
          description: "한달 연속 자세 교정",
          achieved: consecutiveUse >= 30 ? true : false,
        },
        {
          icon: <FaClock />,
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
          icon: <FaCamera />,
          title: "첫 사진",
          description: "사진 분석 1회 달성",
          achieved: totalPicture >= 1 ? true : false,
        },
        {
          icon: <FaCamera />,
          title: "사진 분석 10회",
          description: "사진 분석 10회 달성",
          achieved: totalPicture >= 10 ? true : false,
        },
        {
          icon: <FaCamera />,
          title: "사진 분석 고수",
          description: "사진 분석 30회 이상",
          achieved: totalPicture >= 30 ? true : false,
        },
        {
          icon: <FaCamera />,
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
          icon: <FaComments />,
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
        <h2>업적 달성 현황</h2>
        {achievementCategories.map((group, idx) => (
          <div key={idx} className="achievement-category">
            <h3 className="category-title">{group.category}</h3>
            <div className="achievements-grid">
              {group.achievements.map((item, i) => (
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
          </div>
        ))}
      </section>
    </div>
  );
}
