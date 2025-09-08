import React, { useState } from 'react';

import './Subpage.css'; 
import './Support.css'; 


const faqs = [
    { q: "점수 산정 기준은 무엇인가요?", a: "자세 점수는 어깨 기울기, 목 각도, 골반 균형 등 주요 관절 포인트를 종합하여 실시간으로 계산됩니다." },
    { q: "사진 분석이 잘 되지 않아요.", a: "밝은 조명 아래에서 몸에 붙는 옷을 입고, 배경이 단조로운 곳에서 전신이 나오도록 촬영하면 정확도가 올라갑니다." },
    { q: "실시간 교정 알림이 너무 자주 울려요.", a: "마이페이지 > 알림 설정 메뉴에서 알림 간격을 조절할 수 있습니다." },
];


const FaqItem = ({ faq }) => {
    const [isOpen, setIsOpen] = useState(false);
    return (
        <div className="faq-item">
            <button className="faq-question" onClick={() => setIsOpen(!isOpen)}>
                <span>{faq.q}</span>
                <span className={`arrow ${isOpen ? 'open' : ''}`}>▼</span>
            </button>
            {isOpen && (
                <div className="faq-answer">
                    {faq.a}
                </div>
            )}
        </div>
    );
};

export default function Support() {
  
    return (
        <div className="subpage-container">
            <header className="subpage-header">
                <h1>고객 지원</h1>
              
            </header>
            <div className="subpage-content">
                <h3>자주 묻는 질문 (FAQ)</h3>
                <div className="faq-list">
                    {faqs.map((faq, index) => (
                        <FaqItem key={index} faq={faq} />
                    ))}
                </div>
                <div className="contact-section">
                    <h3>추가 문의하기</h3>
                    <p>원하는 답변을 찾지 못하셨나요? 아래 버튼을 눌러 문의해주세요.</p>
                    <button className="submit-button">이메일 문의하기</button>
                </div>
            </div>
        </div>
    );
}