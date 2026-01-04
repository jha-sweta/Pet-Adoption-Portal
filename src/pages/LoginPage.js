// import React, { useState } from 'react';
// import { useNavigate, Link } from 'react-router-dom';
// // `sendPasswordResetEmail` ko import karein
// import { signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
// import { auth } from '../firebase/config';
// import toast from 'react-hot-toast';
// // Icons import karein
// import { FiEye, FiEyeOff } from 'react-icons/fi';

// const LoginPage = () => {
//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//   const [showPassword, setShowPassword] = useState(false); // Eye icon ke liye state
//   const navigate = useNavigate();

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     try {
//       await signInWithEmailAndPassword(auth, email, password);
//       toast.success('Logged in successfully!');
//       navigate('/');
//     } catch (error) {
//       toast.error(error.message);
//     }
//   };
  
//   // Forgot Password ka function
//   const handleForgotPassword = async () => {
//     const userEmail = prompt("Please enter your email to reset your password:");
//     if (!userEmail) {
//       toast.error("Email is required for password reset.");
//       return;
//     }
//     try {
//       await sendPasswordResetEmail(auth, userEmail);
//       toast.success("Password reset email sent! Please check your inbox.");
//     } catch (error) {
//       toast.error(error.message);
//     }
//   };

//   return (
//     <div className="auth-container">
//       <div className="auth-card">
//         <h2>Login</h2>
//         <form onSubmit={handleSubmit}>
//           <div className="form-group">
//             <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" required />
//           </div>
//           <div className="form-group">
//             <div className="password-input-container">
//               <input 
//                 type={showPassword ? 'text' : 'password'} 
//                 value={password} 
//                 onChange={(e) => setPassword(e.target.value)} 
//                 placeholder="Password" 
//                 required 
//               />
//               <span className="eye-icon" onClick={() => setShowPassword(!showPassword)}>
//                 {showPassword ? <FiEyeOff /> : <FiEye />}
//               </span>
//             </div>
//           </div>
          
//           <p className="forgot-password-link">
//             <a href="#!" onClick={handleForgotPassword}>Forgot Password?</a>
//           </p>

//           <button type="submit">Login</button>
//         </form>
//         <p className="auth-switch-text">
//           Don't have an account? <Link to="/register">Register here</Link>
//         </p>
//       </div>
//     </div>
//   );
// };

// export default LoginPage;
import 'bootstrap/dist/css/bootstrap.min.css';
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../firebase/config';
import toast from 'react-hot-toast';
import { FiEye, FiEyeOff, FiMail, FiLock } from 'react-icons/fi';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast.success('Logged in successfully!');
      navigate('/');
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleForgotPassword = async () => {
    const userEmail = prompt("Please enter your email to reset your password:");
    if (!userEmail) {
      toast.error("Email is required for password reset.");
      return;
    }
    try {
      await sendPasswordResetEmail(auth, userEmail);
      toast.success("Password reset email sent! Please check your inbox.");
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <div className="container-fluid d-flex flex-column align-items-center justify-content-center" style={{ minHeight: '100vh', backgroundColor: '#fcfcfc' }}>
      
      {/* Logo Section */}
      <div className="d-flex align-items-center mb-4">
        <div style={{ backgroundColor: '#2d9d5d', borderRadius: '50%', padding: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
           <img src="https://cdn-icons-png.flaticon.com/512/616/616408.png" alt="logo" style={{ width: '30px', filter: 'invert(1)' }} />
        </div>
        <h1 className="ms-2 fw-bold mb-0" style={{ color: '#2d9d5d', fontSize: '2.5rem' }}>PetAdopt</h1>
      </div>

      <div className="card shadow-sm border-0 p-4 p-md-5" style={{ width: '100%', maxWidth: '450px', borderRadius: '15px' }}>
        <h2 className="text-center fw-bold mb-1" style={{ color: '#333' }}>Welcome Back</h2>
        <p className="text-center text-muted mb-4">Sign in to your account to continue</p>

        <form onSubmit={handleSubmit}>
          {/* Email Group */}
          <div className="mb-3">
            <label className="form-label fw-semibold text-secondary small">Email</label>
            <div className="input-group">
              <span className="input-group-text bg-white border-end-0" style={{ color: '#888' }}><FiMail /></span>
              <input 
                type="email" 
                className="form-control border-start-0 py-2" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                placeholder="Enter your email" 
                required 
                style={{ backgroundColor: '#fff', borderRadius: '0 8px 8px 0' }}
              />
            </div>
          </div>

          {/* Password Group */}
          <div className="mb-2">
            <label className="form-label fw-semibold text-secondary small">Password</label>
            <div className="input-group">
              <span className="input-group-text bg-white border-end-0" style={{ color: '#888' }}><FiLock /></span>
              <input 
                type={showPassword ? 'text' : 'password'} 
                className="form-control border-start-0 border-end-0 py-2" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                placeholder="Enter your password" 
                required 
                style={{ backgroundColor: '#fff' }}
              />
              <span 
                className="input-group-text bg-white border-start-0" 
                style={{ cursor: 'pointer', color: '#888' }}
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </span>
            </div>
          </div>

          {/* Forgot Password */}
          <div className="text-end mb-4">
            <button 
              type="button" 
              onClick={handleForgotPassword} 
              className="btn btn-link p-0 text-decoration-none fw-semibold" 
              style={{ color: '#2d9d5d', fontSize: '0.9rem' }}
            >
              Forgot Password?
            </button>
          </div>

          <button 
            type="submit" 
            className="btn w-100 py-2 fw-bold text-white shadow-sm mb-4" 
            style={{ backgroundColor: '#2d9d5d', borderRadius: '10px', fontSize: '1.1rem' }}
          >
            Sign In
          </button>
        </form>

        <p className="text-center text-muted mb-0" style={{ fontSize: '0.95rem' }}>
          Don't have an account? <Link to="/register" className="fw-bold text-decoration-none" style={{ color: '#2d9d5d' }}>Register here</Link>
        </p>
      </div>

      <Link to="/" className="mt-4 text-decoration-none text-secondary small">
        ← Back to Home
      </Link>
    </div>
  );
};

export default LoginPage;