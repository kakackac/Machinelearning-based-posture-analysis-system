import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../supabaseClient";
import "./SessionResultList.css";
import SessionScoreChart from "../components/SessionScoreChart";
import { useAuth } from "../store/AuthContext";

function SessionResultList() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sessionScores, setSessionScores] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    async function fetchSessions() {
      if (!user) {
        setLoading(false);
        return;
      }
      try {
        const { data, error } = await supabase
          .from("sessions")
          .select("id, session_name, created_at, score")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });

        if (error) {
          throw error;
        }
        setSessions(data);
        // Extract scores and names for the chart (latest 5 sessions)
        const chartData = data
          .slice(0, 5)
          .map((session) => ({
            score: session.score,
            name: session.session_name,
          }))
          .reverse();
        setSessionScores(chartData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchSessions();
  }, [user]);

  if (loading) {
    return <div className="session-list-container">Loading sessions...</div>;
  }

  if (error) {
    return <div className="session-list-container">Error: {error}</div>;
  }

  return (
    <div className="session-list-container">
      <h2>자세 분석 리포트</h2>
      {sessionScores.length > 0 && <SessionScoreChart scores={sessionScores} />}
      {sessions.length === 0 ? (
        <p>저장된 자세분석 결과가 존재하지 않습니다.</p>
      ) : (
        <ul className="session-list">
          {sessions.map((session) => (
            <li key={session.id} className="session-item">
              <Link to={`/session/${session.id}`} className="session-link">
                {session.session_name}
              </Link>
              <span className="session-date">
                {new Date(session.created_at).toLocaleDateString()}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default SessionResultList;
