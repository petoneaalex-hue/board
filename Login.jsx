import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Login.css'; // We will create this or use inline styles

const Login = () => {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    if (phone && password) {
      // Mock login: save user info to localStorage
      localStorage.setItem('user', JSON.stringify({ phone }));
      navigate('/home');
    } else {
      alert('Please enter phone and password');
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h2>تسجيل الدخول</h2>
        <form onSubmit={handleLogin}>
          <div className="input-group">
            <label>رقم الهاتف</label>
            <input 
              type="tel" 
              value={phone} 
              onChange={(e) => setPhone(e.target.value)} 
              placeholder="01xxxxxxxxx"
            />
          </div>
          <div className="input-group">
            <label>كلمة المرور</label>
            <input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)}
              placeholder="******" 
            />
          </div>
          <button type="submit" className="login-btn">دخول</button>
        </form>
      </div>
    </div>
  );
};

export default Login;
