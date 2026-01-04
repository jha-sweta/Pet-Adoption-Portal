// import React from 'react';
// import { useNavigate } from 'react-router-dom';

// const LoginPopup = ({ onClose }) => {
//   const navigate = useNavigate();

//   const handleLoginRedirect = () => {
//     // User ko login page par bhejein
//     navigate('/login');
//   };

//   return (
//     <div className="popup-overlay">
//       <div className="popup-content">
//         <h2>Login Required</h2>
//         <p>To view full pet details and request adoption, you need to be logged in.</p>
//         <div className="popup-actions">
//           <button onClick={handleLoginRedirect} className="btn-login">
//             Login / Register
//           </button>
//           <button onClick={onClose} className="btn-cancel">
//             Go Back
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default LoginPopup;
import 'bootstrap/dist/css/bootstrap.min.css';
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FiLock, FiX } from 'react-icons/fi'; // Icons for the theme

const LoginPopup = ({ onClose }) => {
  const navigate = useNavigate();

  const handleLoginRedirect = () => {
    navigate('/login');
  };

  return (
    <div 
      className="d-flex align-items-center justify-content-center position-fixed top-0 start-0 w-100 h-100" 
      style={{ 
        backgroundColor: 'rgba(0, 0, 0, 0.5)', 
        backdropFilter: 'blur(4px)', 
        zIndex: 1050 
      }}
      onClick={onClose} // Close if clicking background
    >
      <div 
        className="card border-0 shadow-lg text-center p-4 p-md-5 position-relative" 
        style={{ maxWidth: '450px', borderRadius: '20px', backgroundColor: '#fff' }}
        onClick={(e) => e.stopPropagation()} // Prevent close when clicking card
      >
        {/* Close Icon */}
        <button 
          onClick={onClose}
          className="btn position-absolute top-0 end-0 m-3 text-muted"
          style={{ background: 'none', border: 'none' }}
        >
          <FiX size={24} />
        </button>

        {/* Icon Header */}
        <div 
          className="d-inline-flex align-items-center justify-content-center mb-4"
          style={{ 
            backgroundColor: '#f0fdf4', 
            width: '80px', 
            height: '80px', 
            borderRadius: '50%',
            color: '#2d9d5d'
          }}
        >
          <FiLock size={40} />
        </div>

        <h2 className="fw-bold mb-3" style={{ color: '#333' }}>Login Required</h2>
        <p className="text-muted mb-4 px-2">
          To view full pet details and request adoption, you need to be part of our community.
        </p>

        <div className="d-grid gap-3">
          <button 
            onClick={handleLoginRedirect} 
            className="btn btn-success py-3 fw-bold shadow-sm"
            style={{ backgroundColor: '#2d9d5d', border: 'none', borderRadius: '12px' }}
          >
            Login / Register
          </button>
          
          <button 
            onClick={onClose} 
            className="btn py-2 fw-semibold text-muted"
            style={{ background: 'none', border: 'none' }}
          >
            Go Back
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginPopup;