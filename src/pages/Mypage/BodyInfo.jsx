import React from 'react';

import './Subpage.css';

export default function BodyInfo() {
   

   
    const handleSubmit = (e) => {
        e.preventDefault();
        alert("신체 정보가 저장되었습니다.");
    };

    return (
        <div className="subpage-container">
            <header className="subpage-header">
                <h1>신체 정보 입력</h1>
             
            </header>
        
            <form className="subpage-content" onSubmit={handleSubmit}>
                <div className="form-group">
                    <label htmlFor="height">키 (cm)</label>
                    <input type="number" id="height" placeholder="예: 175" />
                </div>
                <div className="form-group">
                    <label htmlFor="weight">몸무게 (kg)</label>
                    <input type="number" id="weight" placeholder="예: 70" />
                </div>
                <button type="submit" className="submit-button">저장하기</button>
            </form>
        </div>
    );
}