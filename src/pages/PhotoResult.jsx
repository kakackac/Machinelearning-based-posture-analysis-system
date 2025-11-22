
import React, { useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import './PhotoResult.css';


import * as drawingUtils from '@mediapipe/drawing_utils';
import * as Pose from '@mediapipe/pose';

const detailedSuggestions = {
    0: {
        main: "매우 올바른 자세를 유지하고 있습니다!",
        details: [
            "평소에도 이 자세를 유지하여 건강한 습관을 이어나가세요.",
            "꾸준한 스트레칭과 운동으로 코어 근육을 강화하면 더욱 좋습니다."
        ]
    },
    1: {
        main: "목이 앞으로 나와있습니다. 거북목 증후군에 주의하세요.",
        details: [
            "턱을 당기고 시선을 정면보다 살짝 위로 두세요.",
            "모니터 높이를 눈높이에 맞추고, 스마트폰 사용 시 고개를 숙이지 않도록 주의하세요.",
            "틈틈이 목 스트레칭을 해주세요."
        ]
    },
    2: {
        main: "양쪽 어깨 높이가 불균형합니다. 어깨 비대칭에 유의하세요.",
        details: [
            "양쪽 어깨 높이를 거울을 보고 의식적으로 맞춰주세요.",
            "한쪽으로만 가방을 메거나 다리를 꼬는 습관은 피해주세요.",
            "어깨와 등 근육을 강화하는 운동을 꾸준히 하세요."
        ]
    },
    3: {
        main: "고개가 아래로 숙여져 있습니다. 목과 어깨에 부담을 줄 수 있습니다.",
        details: [
            "턱을 가볍게 당겨 목이 일직선이 되도록 해주세요.",
            "책이나 모니터를 볼 때 눈높이에 맞춰 들어 올리세요.",
            "장시간 고개를 숙이는 작업을 피하고 자주 휴식하세요."
        ]
    },
    4: {
        main: "전체적인 자세가 한쪽으로 비뚤어져 있습니다. 골반 및 척추 불균형이 의심됩니다.",
        details: [
            "양쪽 엉덩이에 무게를 균등하게 분배하여 바르게 앉거나 서세요.",
            "다리를 꼬는 습관은 반드시 고쳐야 합니다.",
            "자세 교정 운동(예: 필라테스, 요가)을 고려해보세요."
        ]
    },
    5: {
        main: "어깨가 앞으로 말려있습니다. 라운드 숄더에 주의하세요.",
        details: [
            "가슴을 펴고 어깨를 뒤로 살짝 젖히는 자세를 유지하세요.",
            "가슴과 어깨 앞쪽 근육을 스트레칭하고, 등 근육을 강화하는 운동을 병행하세요.",
            "컴퓨터 작업 시 팔꿈치를 몸에 붙이고 키보드를 너무 멀리 두지 마세요."
        ]
    },
    6: {
        main: "머리가 한쪽으로 기울어져 있습니다. 목 근육 불균형에 주의하세요.",
        details: [
            "머리를 항상 정중앙에 위치하도록 의식적으로 노력하세요.",
            "오랜 시간 같은 방향으로 고개를 기울이는 습관을 피하세요.",
            "목 주변의 근육을 균형 있게 스트레칭하고 강화하는 운동을 해주세요."
        ]
    }
};

export default function PhotoResult() {
    const location = useLocation();
    const navigate = useNavigate();
    const canvasRef = useRef(null);

    const { previewSrc, analysisResult } = location.state || {};
    const { label_code, label_name, landmarks } = analysisResult || {};

    const currentDetailedSuggestion = detailedSuggestions[label_code] || detailedSuggestions[0];

    useEffect(() => {
        if (!previewSrc || !canvasRef.current) return;

        const drawLandmarks = async () => {
            const canvas = canvasRef.current;
            const ctx = canvas.getContext('2d');
            const img = new Image();
            img.src = previewSrc;

            img.onload = () => {
                // 캔버스 크기를 이미지 원본 크기에 맞춤
                canvas.width = img.width;
                canvas.height = img.height;

                // 이미지 그리기
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

            
                if (landmarks && landmarks.length > 0) {
                    let formattedLandmarks = [];

                    
                    if (typeof landmarks[0] === 'number') {
                        for (let i = 0; i < landmarks.length; i += 4) {
                            formattedLandmarks.push({
                                x: landmarks[i],
                                y: landmarks[i + 1],
                                z: landmarks[i + 2],
                                visibility: landmarks[i + 3]
                            });
                        }
                    } else {
                        
                        formattedLandmarks = landmarks;
                    }

                   
                    drawingUtils.drawConnectors(ctx, formattedLandmarks, Pose.POSE_CONNECTIONS,
                        { color: '#00FF00', lineWidth: 5 });

                   
                    drawingUtils.drawLandmarks(ctx, formattedLandmarks,
                        { color: '#FF0000', lineWidth: 2, radius: 5 });
                }
            };
        };

        drawLandmarks();
    }, [landmarks, previewSrc]);

    if (!previewSrc || !analysisResult) {
        return (
            <div className="result-page-container error">
                <h2>잘못된 접근입니다.</h2>
                <p>분석 데이터가 없습니다. 사진 업로드 페이지로 돌아가주세요.</p>
                <button className="back-button" onClick={() => navigate('/photo')}>되돌아가기</button>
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
                    <canvas ref={canvasRef} className="result-canvas"></canvas>
                </div>

                <div className="details-section">
                    <h2>진단 결과</h2>
                    <p className="result-label">{label_name}</p>

                    <h2>교정 제안</h2>
                    <div className="suggestion-content">
                       
                        <ul className="detailed-suggestions-list">
                            
                            <li className="main-suggestion-item">
                                {currentDetailedSuggestion.main}
                            </li>

                            
                            {currentDetailedSuggestion.details &&
                                currentDetailedSuggestion.details.map((detail, index) => (
                                    <li key={index}>{detail}</li>
                                ))
                            }
                        </ul>
                    </div>
                </div>
            </div>

            <button className="back-button" onClick={() => navigate('/photo')}>
                되돌아가기
            </button>
        </div>
    );
}