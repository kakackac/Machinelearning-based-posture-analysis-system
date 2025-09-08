import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "../supabaseClient";
import { Line, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler,
} from "chart.js";
import { FaPencilAlt, FaSave, FaTrashAlt } from "react-icons/fa"; // 연필, 저장 및 휴지통 아이콘 import

// Import the CSS file
import "./SessionResult.css";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler
);

const POSE_CLASSES = [
  "바른 자세",
  "목 내민 자세",
  "기울어진 어깨",
  "숙인 고개",
  "비뚤어진 자세",
  "굽은 어깨",
  "꺾인 고개",
];
const CHUNK_SIZE = 10;

export default function SessionResult() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sessionInfo, setSessionInfo] = useState(null);
  const [predictions, setPredictions] = useState([]);
  const [chartData, setChartData] = useState(null);
  const [overallScore, setOverallScore] = useState(0);
  const [mostFrequentIncorrectPosture, setMostFrequentIncorrectPosture] =
    useState(null);

  const [isEditingName, setIsEditingName] = useState(false); // 이름 편집 모드 상태
  const [editedSessionName, setEditedSessionName] = useState(""); // 편집 중인 세션 이름

  // sessionInfo가 로드되면 editedSessionName 초기화
  useEffect(() => {
    if (sessionInfo) {
      setEditedSessionName(sessionInfo.session_name);
    }
  }, [sessionInfo]);

  useEffect(() => {
    const fetchSessionData = async () => {
      if (!sessionId) return;
      try {
        setLoading(true);

        const { data: sessionHeader, error: sessionHeaderError } =
          await supabase
            .from("sessions")
            .select("session_name, created_at, duration_seconds")
            .eq("id", sessionId)
            .single();

        if (sessionHeaderError) throw sessionHeaderError;
        setSessionInfo(sessionHeader);

        const { data: predictionData, error: predictionError } = await supabase
          .from("predictions")
          .select("*")
          .eq("session_id", sessionId)
          .order("timestamp_offset", { ascending: true });

        if (predictionError) throw predictionError;
        setPredictions(predictionData);
      } catch (err) {
        setError("세션 데이터를 불러오는 데 실패했습니다: " + err.message);
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchSessionData();
  }, [sessionId]);

  useEffect(() => {
    if (predictions.length === 0) return;

    const totalPredictions = predictions.length;
    const correctPostureCount = predictions.filter(
      (p) => p.predicted_class === 0
    ).length;
    const score =
      totalPredictions > 0
        ? Math.round((correctPostureCount / totalPredictions) * 100)
        : 0;
    setOverallScore(score);

    // Calculate most frequent incorrect posture
    const incorrectPredictions = predictions.filter(
      (p) => p.predicted_class !== 0
    );

    if (incorrectPredictions.length > 0) {
      const incorrectPostureCounts = incorrectPredictions.reduce((acc, p) => {
        acc[p.predicted_class] = (acc[p.predicted_class] || 0) + 1;
        return acc;
      }, {});

      let maxCount = 0;
      let mostFrequentClassId = null;

      for (const classId in incorrectPostureCounts) {
        if (incorrectPostureCounts[classId] > maxCount) {
          maxCount = incorrectPostureCounts[classId];
          mostFrequentClassId = classId;
        }
      }
      setMostFrequentIncorrectPosture(POSE_CLASSES[mostFrequentClassId]);
    } else {
      setMostFrequentIncorrectPosture(null); // No incorrect postures
    }

    const timelineLabels = [];
    const timelineScores = [];
    for (let i = 0; i < totalPredictions; i += CHUNK_SIZE) {
      const chunk = predictions.slice(i, i + CHUNK_SIZE);
      const correctInChunk = chunk.filter(
        (p) => p.predicted_class === 0
      ).length;
      const chunkScore = Math.round((correctInChunk / chunk.length) * 100);
      timelineLabels.push(`${i + CHUNK_SIZE}초`);
      timelineScores.push(chunkScore);
    }

    const timelineData = {
      labels: timelineLabels,
      datasets: [
        {
          label: "구간별 바른 자세 점수",
          data: timelineScores,
          borderColor: "rgb(75, 192, 192)",
          backgroundColor: "rgba(75, 192, 192, 0.2)",
          fill: true,
          tension: 0.3,
          pointRadius: 5,
          pointHoverRadius: 8,
        },
      ],
    };

    const postureCounts = predictions.reduce((acc, p) => {
      acc[p.predicted_class] = (acc[p.predicted_class] || 0) + 1;
      return acc;
    }, {});

    const ratioData = {
      labels: Object.keys(postureCounts).map(
        (classId) => POSE_CLASSES[classId]
      ),
      datasets: [
        {
          label: "자세 비율",
          data: Object.values(postureCounts),
          backgroundColor: [
            "rgba(46, 204, 113, 0.7)",
            "rgba(231, 76, 60, 0.7)",
            "rgba(241, 196, 15, 0.7)",
            "rgba(52, 152, 219, 0.7)",
            "rgba(155, 89, 182, 0.7)",
            "rgba(230, 126, 34, 0.7)",
            "rgba(149, 165, 166, 0.7)",
          ],
          borderColor: "#ffffff",
          borderWidth: 2,
        },
      ],
    };

    setChartData({ timelineData, ratioData });
  }, [predictions]);

  const lineChartOptions = {
    scales: {
      y: {
        beginAtZero: true,
        max: 110, // Set max to 110
        ticks: {
          max: 100, // Display ticks up to 100
          callback: (v) => v + "점", // Keep existing callback
        },
      },
    },
    plugins: {
      tooltip: {
        callbacks: {
          afterBody: (tooltipItems) => {
            const dataIndex = tooltipItems[0].dataIndex;
            const startIndex = dataIndex * CHUNK_SIZE;
            const endIndex = startIndex + CHUNK_SIZE;
            const chunk = predictions.slice(startIndex, endIndex);
            if (chunk.length === 0) return "";
            const chunkCounts = chunk.reduce((acc, p) => {
              acc[p.predicted_class] = (acc[p.predicted_class] || 0) + 1;
              return acc;
            }, {});
            let tooltipText = ["\n--- 해당 구간 비율 ---"];
            Object.entries(chunkCounts).forEach(([classId, count]) => {
              const percentage = ((count / chunk.length) * 100).toFixed(1);
              tooltipText.push(`${POSE_CLASSES[classId]}: ${percentage}%`);
            });
            return tooltipText;
          },
        },
      },
    },
  };

  const doughnutChartOptions = {
    plugins: {
      tooltip: {
        callbacks: {
          label: (tooltipItem) => {
            const total = tooltipItem.dataset.data.reduce(
              (acc, val) => acc + val,
              0
            );
            const currentValue = tooltipItem.raw;
            const percentage = ((currentValue / total) * 100).toFixed(1);
            return `${tooltipItem.label}: ${percentage}%`;
          },
        },
      },
    },
  };

  // --- Event Handlers for Name Editing ---
  const handleEditClick = () => {
    setIsEditingName(true);
  };

  const handleNameChange = (e) => {
    setEditedSessionName(e.target.value);
  };

  const handleSaveNameEdit = async () => {
    if (!editedSessionName.trim()) {
      alert("세션 이름은 비워둘 수 없습니다.");
      return;
    }
    try {
      const { error } = await supabase
        .from("sessions")
        .update({ session_name: editedSessionName.trim() })
        .eq("id", sessionId);

      if (error) throw error;

      setSessionInfo((prev) => ({
        ...prev,
        session_name: editedSessionName.trim(),
      }));
      setIsEditingName(false);
    } catch (err) {
      console.error("세션 이름 변경 실패:", err);
      alert("세션 이름 변경에 실패했습니다: " + err.message);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSaveNameEdit();
    }
  };

  const handleDeleteSession = async () => {
    if (
      !window.confirm(
        "정말로 이 세션을 삭제하시겠습니까? 모든 관련 데이터가 영구적으로 삭제됩니다."
      )
    ) {
      return;
    }
    try {
      // Delete associated predictions first
      const { error: predictionsError } = await supabase
        .from("predictions")
        .delete()
        .eq("session_id", sessionId);

      if (predictionsError) throw predictionsError;

      // Then delete the session
      const { error: sessionError } = await supabase
        .from("sessions")
        .delete()
        .eq("id", sessionId);

      if (sessionError) throw sessionError;

      alert("세션이 성공적으로 삭제되었습니다.");
      navigate("/report"); // Navigate to home page or session list
    } catch (err) {
      console.error("세션 삭제 실패:", err);
      alert("세션 삭제에 실패했습니다: " + err.message);
    }
  };

  if (loading) return <div>결과를 불러오는 중입니다...</div>;
  if (error) return <div>오류: {error}</div>;
  if (!chartData) return <div>차트 데이터를 생성하는 중입니다...</div>;

  return (
    <div className="session-result-container">
      {sessionInfo && (
        <div className="session-name-display">
          {isEditingName ? (
            <>
              <input
                type="text"
                className="session-name-input"
                value={editedSessionName}
                onChange={handleNameChange}
                onKeyDown={handleKeyDown}
              />
              <button onClick={handleSaveNameEdit} className="save-name-button">
                <FaSave />
              </button>
            </>
          ) : (
            <div className="session-name-display">
              <h2 className="session-name">{sessionInfo.session_name}</h2>
              <button onClick={handleEditClick} className="edit-name-button">
                <FaPencilAlt />
              </button>
              <button
                onClick={handleDeleteSession}
                className="delete-session-button"
              >
                <FaTrashAlt />
              </button>
            </div>
          )}
        </div>
      )}

      <div className="score-card">
        <h2>자세 점수</h2>
        <p className="overall-score">{overallScore}점</p>
      </div>

      <div className="chart-section">
        <h2>시간에 따른 자세 점수 변화</h2>
        <Line data={chartData.timelineData} options={lineChartOptions} />
      </div>

      <div className="chart-section">
        <h2>전체 자세 비율</h2>
        <div className="doughnut-chart-container">
          <Doughnut data={chartData.ratioData} options={doughnutChartOptions} />
        </div>
      </div>

      <div className="advice-section">
        {overallScore >= 90 ? (
          <p className="advice-praise">
            훌륭합니다! 바른 자세를 아주 잘 유지하셨어요.
            <br />
            이대로 꾸준히 노력하시면 건강한 자세를 유지할 수 있을 거예요!
          </p>
        ) : (
          <p className="advice-improvement">
            {" "}
            <span className="highlight">
              {mostFrequentIncorrectPosture}
            </span>{" "}
            자세가 가장 자주 관찰되었습니다.
            <br /> 이 자세에 대한 개선이 필요해 보여요.
            <br /> 다음에는 이 자세에 좀 더 신경 써보아요!
          </p>
        )}
      </div>
    </div>
  );
}
