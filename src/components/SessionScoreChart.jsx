import React from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

function SessionScoreChart({ scores }) {
  const data = {
    labels: scores.map((session) => session.name),
    datasets: [
      {
        label: "자세 점수",
        data: scores.map((session) => session.score),
        borderColor: "rgb(75, 192, 192)",
        backgroundColor: "rgba(75, 192, 192, 0.2)",
        tension: 0.1,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: "top",
      },
      title: {
        display: true,
        text: "최근 자세 점수 변화",
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100, // Extend max for better visibility
      },
    },
  };

  return (
    <div
      className="chart-container"
      style={{
        backgroundColor: "#fff",
        padding: "16px",
        borderRadius: "8px",
        boxShadow: "0 2px 6px rgba(0, 0, 0, 0.1)",
      }}
    >
      <Line data={data} options={options} />
    </div>
  );
}

export default SessionScoreChart;
