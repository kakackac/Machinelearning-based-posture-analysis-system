

import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import './PhotoResult.css';

export default function PhotoResult() {
    const location = useLocation();
    const navigate = useNavigate();

    const { previewSrc, analysisResult } = location.state || {};

    if (!previewSrc || !analysisResult) {
        return (
            <div className="result-page-container error">
                <h2>잘못된 접근입니다.</h2>
                <p>분석 데이터가 없습니다. 사진 업로드 페이지로 돌아가주세요.</p>
                <button className="back-button" onClick={() => navigate('/photo')}>다시 분석하기</button>
            </div>
        );
    }

    return (
        <div className="result-page-container">
            <h1 style={{
        fontSize: "var(--font-size-xxl)",
        marginBottom: "var(--gap-13xl)",
        color: "var(--color-black)",
        fontWeight: "bold",
      }}>
        사진 분석 결과
      </h1>

            <div className="result-content-wrapper">
                <div className="image-section">
                    <img src={previewSrc} alt="분석된 사진" className="result-preview-image" />
                </div>

                <div className="details-section">
                    <h2>진단 결과</h2>
                    <p className="summary-text result-label">{analysisResult.label_name}</p>

                    <h2>교정 제안</h2>
                    <p className="summary-text result-suggestion">{analysisResult.suggestion}</p>
                </div>
            </div>

           
            <button className="back-button" onClick={() => navigate('/photo')}>
                다시 분석하기
            </button>
        </div>
    );
}