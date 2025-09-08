import React from 'react';

import './Subpage.css';
import './PhotoManagement.css';


import photoSample1 from '../../assets/images/photo-sample-1.png';
import photoSample2 from '../../assets/images/photo-sample-2.png';
import photoSample3 from '../../assets/images/photo-sample-3.png';

const mockPhotos = [
    { id: 1, date: "2025-02-25", type: "정면 서있는 자세", score: 80, imageUrl: photoSample1 },
    { id: 2, date: "2025-02-21", type: "측면 앉은 자세", score: 81, imageUrl: photoSample2 },
    { id: 3, date: "2025-02-12", type: "정면 서있는 자세", score: 79, imageUrl: photoSample3 },
];

export default function PhotoManagement() {
    

    const handleDelete = (photoId) => {
        if (window.confirm("정말로 이 사진을 삭제하시겠습니까?")) {
            alert(`${photoId}번 사진이 삭제되었습니다.`);
        }
    };

    return (
        <div className="subpage-container">
            <header className="subpage-header">
                <h1>사진 관리</h1>
               
            </header>
            <div className="subpage-content">
                <p>분석을 위해 업로드했던 사진들을 확인하고 관리할 수 있습니다.</p>
                <div className="photo-gallery">
                    {mockPhotos.map(photo => (
                        <div key={photo.id} className="photo-card">
                            <img src={photo.imageUrl} alt={`${photo.date} ${photo.type}`} />

                           
                            <div className="photo-info">
                                <span className="photo-date">{photo.date}</span>
                                <span className="photo-type">{photo.type}</span>
                                <span className="photo-score">{photo.score}점</span>
                            </div>

                            <button
                                className="delete-button"
                                onClick={() => handleDelete(photo.id)}
                            >
                                삭제
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}