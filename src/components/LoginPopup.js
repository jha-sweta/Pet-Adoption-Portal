import React from 'react';
import { useNavigate } from 'react-router-dom';

const LoginPopup = ({ onClose }) => {
  const navigate = useNavigate();

  const handleLoginRedirect = () => {
    // User ko login page par bhejein
    navigate('/login');
  };

  return (
    <div className="popup-overlay">
      <div className="popup-content">
        <h2>Login Required</h2>
        <p>To view full pet details and request adoption, you need to be logged in.</p>
        <div className="popup-actions">
          <button onClick={handleLoginRedirect} className="btn-login">
            Login / Register
          </button>
          <button onClick={onClose} className="btn-cancel">
            Go Back
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginPopup;