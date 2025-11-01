import React from 'react';
import './Rank.css';
import { useNavigate } from 'react-router-dom';
import {
    FaTrophy,
    FaCalendarCheck,
    FaClock,
    FaBullseye,
    FaCamera,
    FaComments,
    FaStar,
    FaMedal,
    FaLock
} from 'react-icons/fa';

export default function RankPage() {
    const navigate = useNavigate();

    // ✅ 카테고리별 업적 데이터 (일부 달성 예시)
    const achievementCategories = [
        {
            category: "첫 시작",
            achievements: [
                { icon: <FaStar />, title: "첫 시작", description: "첫 자세 측정 완료", achieved: true },
            ]
        },
        {
            category: " 좋은 자세 유지(시간)",
            achievements: [
                { icon: <FaTrophy />, title: "좋은 자세 5분", description: "5분 동안 좋은 자세 80점 이상 유지", achieved: true },
                { icon: <FaTrophy />, title: "좋은 자세 10분", description: "10분 동안 좋은 자세 80점 이상 유지", achieved: false },
                { icon: <FaTrophy />, title: "좋은 자세 30분", description: "30분 동안 좋은 자세 80점 이상 유지", achieved: false },
                { icon: <FaTrophy />, title: "좋은 자세 1시간", description: "1시간 동안 좋은 자세 80점 이상 유지", achieved: false },
                { icon: <FaTrophy />, title: "좋은 자세 3시간", description: "3시간 동안 좋은 자세 80점 이상 유지", achieved: false },
                { icon: <FaTrophy />, title: "좋은 자세 6시간", description: "6시간 동안 좋은 자세 80점 이상 유지", achieved: false },
            ]
        },
        {
            category: "좋은 자세 유지(날짜)",
            achievements: [
                { icon: <FaCalendarCheck />, title: "좋은 자세 1일", description: "하루 동안 좋은 자세 80점 이상 유지", achieved: true },
                { icon: <FaCalendarCheck />, title: "좋은 자세 3일", description: "3일 동안 좋은 자세 80점 이상 유지", achieved: false },
                { icon: <FaCalendarCheck />, title: "좋은 자세 7일", description: "일주일 동안 좋은 자세 80점 이상 유지", achieved: false },
                { icon: <FaCalendarCheck />, title: "좋은 자세 2주", description: "2주 동안 좋은 자세 80점 이상 유지", achieved: false },
                { icon: <FaCalendarCheck />, title: "좋은 자세 한달", description: "한달 동안 좋은 자세 80점 이상 유지", achieved: false },
                { icon: <FaCalendarCheck />, title: "좋은 자세 반년", description: "반년 동안 좋은 자세 80점 이상 유지", achieved: false },
                { icon: <FaCalendarCheck />, title: "좋은 자세 1년", description: "일년 동안 좋은 자세 80점 이상 유지", achieved: false },
            ]
        },
        {
            category: "꾸준함 (사이트 이용 연속일)",
            achievements: [
                { icon: <FaClock />, title: "꾸준함의 시작", description: "3일 연속 자세 교정 사이트 이용", achieved: true },
                { icon: <FaClock />, title: "꾸준함", description: "7일 연속 자세 교정 사이트 이용", achieved: false },
                { icon: <FaClock />, title: "한결같음", description: "한달 연속 자세 교정 사이트 이용", achieved: false },
                { icon: <FaClock />, title: "교정 루틴 시작", description: "반년 연속 자세 교정 사이트 이용", achieved: false },
                { icon: <FaClock />, title: "교정 루틴 완성", description: "일년 연속 자세 교정 사이트 이용", achieved: false },
            ]
        },
        {
            category: "점수 상승",
            achievements: [
                { icon: <FaBullseye />, title: "점수 상승 +5", description: "점수 5점 상승 달성", achieved: false },
                { icon: <FaBullseye />, title: "점수 상승 +10", description: "점수 10점 상승 달성", achieved: false },
                { icon: <FaMedal />, title: "나날이 발전", description: "2주 연속 자세 점수 상승 달성", achieved: false },
            ]
        },
        {
            category: "평균 점수 달성",
            achievements: [
                { icon: <FaTrophy />, title: "자세 보통", description: "평균 점수 60점 이상 달성", achieved: true },
                { icon: <FaTrophy />, title: "자세 약간 좋음", description: "평균 점수 70점 이상 달성", achieved: true },
                { icon: <FaTrophy />, title: "자세 좋음", description: "평균 점수 80점 이상 달성", achieved: false },
                { icon: <FaTrophy />, title: "자세 천재", description: "평균 점수 90점 이상 달성", achieved: false },
            ]
        },
        {
            category: "사진 분석",
            achievements: [
                { icon: <FaCamera />, title: "첫 사진", description: "사진 분석 1회 달성", achieved: true },
                { icon: <FaCamera />, title: "사진 분석 10회", description: "사진 분석 10회 달성", achieved: false },
                { icon: <FaCamera />, title: "사진 분석왕", description: "사진 분석 200회 이상", achieved: false },
            ]
        },
        {
            category: "리포트 & 챗봇 관련",
            achievements: [
                { icon: <FaTrophy />, title: "첫 감상", description: "첫 리포트 확인", achieved: false },
                { icon: <FaComments />, title: "첫 채팅", description: "챗봇과의 첫 대화", achieved: true },
            ]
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
                    <button className="challenge-button" onClick={() => navigate('/live')}>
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
                                    className={`achievement-card ${item.achieved ? 'achieved' : 'locked'}`}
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

