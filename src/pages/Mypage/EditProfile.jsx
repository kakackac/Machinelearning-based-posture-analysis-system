import React, { useState, useEffect } from 'react';
import { useAuth } from '../../store/AuthContext';
import './Subpage.css';

export default function EditProfile() {
  const { user, updateUserName, updateUserPassword } = useAuth();

  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (user?.user_metadata?.name) {
      setName(user.user_metadata.name);
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess('');

    // 1. 비밀번호 변경 로직
    if (password) {
      if (password !== confirmPassword) {
        setError('새 비밀번호가 일치하지 않습니다.');
        setLoading(false);
        return;
      }
      try {
        await updateUserPassword(password);
        setSuccess('비밀번호가 성공적으로 변경되었습니다.');
        setPassword('');
        setConfirmPassword('');
      } catch (err) {
        setError(err.message);
        setLoading(false);
        return; // 비밀번호 변경 실패 시 이름 변경 시도 안함
      }
    }

    // 2. 이름 변경 로직
    if (name !== user.user_metadata.name) {
      try {
        await updateUserName(name);
        // 성공 메시지가 이미 비밀번호 변경으로 설정되었을 수 있으므로, 추가적인 메시지를 설정하거나 기존 메시지에 덧붙일 수 있습니다.
        setSuccess(prev => prev ? prev + ' 그리고 이름이 변경되었습니다.' : '이름이 성공적으로 변경되었습니다.');
      } catch (err) {
        setError(err.message);
      }
    }
    
    setLoading(false);
  };

  return (
    <div className="subpage-container">
      <header className="subpage-header">
        <h1>프로필 수정</h1>
      </header>
      
      <form className="subpage-content" onSubmit={handleSubmit}>
        {error && <p className="form-error">{error}</p>}
        {success && <p className="form-success">{success}</p>}

        <div className="form-group">
          <label htmlFor="email">이메일</label>
          <input type="email" id="email" value={user?.email || ''} readOnly />
        </div>
        <div className="form-group">
          <label htmlFor="name">이름</label>
          <input 
            type="text" 
            id="name" 
            value={name}
            onChange={(e) => setName(e.target.value)} 
          />
        </div>
        <div className="form-group">
          <label htmlFor="password">새 비밀번호</label>
          <input 
            type="password" 
            id="password" 
            placeholder="변경할 경우에만 입력" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label htmlFor="confirmPassword">새 비밀번호 확인</label>
          <input 
            type="password" 
            id="confirmPassword" 
            placeholder="변경할 경우에만 입력"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </div>
        <button type="submit" className="submit-button" disabled={loading}>
          {loading ? '저장 중...' : '저장하기'}
        </button>
      </form>
    </div>
  );
}