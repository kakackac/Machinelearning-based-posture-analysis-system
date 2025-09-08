import React from 'react';

import './Subpage.css';

export default function EditProfile() {


   
    const handleSubmit = (e) => {
        e.preventDefault();
        alert("프로필 정보가 저장되었습니다.");
    };

    return (
        <div className="subpage-container">
            <header className="subpage-header">
                <h1>프로필 수정</h1>
                
            </header>
           
            <form className="subpage-content" onSubmit={handleSubmit}>
                <div className="form-group">
                    <label htmlFor="username">이름</label>
                    <input type="text" id="username" defaultValue="홍길동" />
                </div>
                <div className="form-group">
                    <label htmlFor="email">이메일</label>
                    <input type="email" id="email" defaultValue="gildong@example.com" readOnly />
                </div>
                <div className="form-group">
                    <label htmlFor="password">새 비밀번호</label>
                    <input type="password" id="password" placeholder="변경할 경우에만 입력" />
                </div>
                <button type="submit" className="submit-button">저장하기</button>
            </form>
        </div>
    );
}