import React from 'react';
import './Subpage.css';

export default function NotificationSettings() {

    
    const handleSubmit = (e) => {
        e.preventDefault(); 
        alert("설정이 저장되었습니다."); 
    };

    return (
        <div className="subpage-container">
            <header className="subpage-header">
                <h1>알림 설정</h1>
            </header>
          
            <form className="subpage-content" onSubmit={handleSubmit}>
                <div className="form-group">
                    <label htmlFor="sound">경고음 종류</label>
                    <select id="sound">
                        <option>기본 경고음</option>
                        <option>부드러운 알림</option>
                        <option>진동</option>
                    </select>
                </div>
                <div className="form-group">
                    <label htmlFor="interval">알림 간격 (분)</label>
                    <select id="interval">
                        <option>10초마다</option>
                        <option>30초마다</option>
                        <option>1분마다</option>
                        <option>5분마다</option>
                    </select>
                </div>
                <button type="submit" className="submit-button">설정 저장</button>
            </form>
        </div>
    );
}