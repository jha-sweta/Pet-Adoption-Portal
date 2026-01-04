// import React, { useState } from 'react';
// import { useNavigate, Link } from 'react-router-dom';
// import { createUserWithEmailAndPassword } from 'firebase/auth';
// import { doc, setDoc } from 'firebase/firestore';
// import { auth, db } from '../firebase/config';
// import toast from 'react-hot-toast';
// import { FiEye, FiEyeOff } from 'react-icons/fi';

// const RegisterPage = () => {
//   const [name, setName] = useState('');
//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//   const [phone, setPhone] = useState(''); // New state for phone
//   const [address, setAddress] = useState(''); // New state for address
//   const [showPassword, setShowPassword] = useState(false);
//   const navigate = useNavigate();

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     try {
//       const userCredential = await createUserWithEmailAndPassword(auth, email, password);
//       const user = userCredential.user;
      
//       // Add new fields to the user document
//       await setDoc(doc(db, 'users', user.uid), {
//         uid: user.uid,
//         name: name,
//         email: email,
//         phone: phone,
//         address: address,
//         wishlist: []
//       });

//       toast.success('Registered successfully!');
//       navigate('/');
//     } catch (error) {
//       toast.error(error.message);
//     }
//   };

//   return (
//     <div className="auth-container">
//       <div className="auth-card">
//         <h2>Register</h2>
//         <form onSubmit={handleSubmit}>
//           <div className="form-group">
//             <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name" required />
//           </div>
//           <div className="form-group">
//             <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" required />
//           </div>
//           <div className="form-group">
//             <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone Number" required />
//           </div>
//           <div className="form-group">
//             <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="City, State" required />
//           </div>
//           <div className="form-group">
//             <div className="password-input-container">
//                <input 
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
//           <button type="submit">Register</button>
//         </form>
//         <p className="auth-switch-text">
//           Already have an account? <Link to="/login">Login here</Link>
//         </p>
//       </div>
//     </div>
//   );
// };

// export default RegisterPage;
import 'bootstrap/dist/css/bootstrap.min.css';
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase/config';
import toast from 'react-hot-toast';
import { FiEye, FiEyeOff, FiUser, FiMail, FiPhone, FiMapPin, FiLock, FiUserPlus } from 'react-icons/fi';

const RegisterPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        name: name,
        email: email,
        phone: phone,
        address: address,
        wishlist: []
      });

      toast.success('Registered successfully!');
      navigate('/');
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <div className="container-fluid d-flex flex-column align-items-center justify-content-center py-5" style={{ minHeight: '100vh', backgroundColor: '#fcfcfc' }}>
      
      {/* Top Icon */}
      <div className="mb-4" style={{ backgroundColor: '#2d9d5d', borderRadius: '50%', padding: '15px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 10px rgba(45, 157, 93, 0.2)' }}>
         <FiUserPlus size={35} color="white" />
      </div>

      <div className="card shadow-sm border-0 p-4 p-md-5" style={{ width: '100%', maxWidth: '500px', borderRadius: '20px' }}>
        <h2 className="text-center fw-bold mb-1" style={{ color: '#333' }}>Create Account</h2>
        <p className="text-center text-muted mb-4 small">Join our pet adoption community</p>

        <form onSubmit={handleSubmit}>
          {/* Full Name */}
          <div className="mb-3">
            <label className="form-label fw-semibold text-secondary small d-flex align-items-center">
                <FiUser className="me-2" /> Full Name
            </label>
            <input 
                type="text" 
                className="form-control py-2 px-3 shadow-none" 
                value={name} 
                onChange={(e) => setName(e.target.value)} 
                placeholder="Enter your full name" 
                required 
                style={{ backgroundColor: '#fdfdfd', borderRadius: '10px' }}
            />
          </div>

          {/* Email */}
          <div className="mb-3">
            <label className="form-label fw-semibold text-secondary small d-flex align-items-center">
                <FiMail className="me-2" /> Email
            </label>
            <input 
                type="email" 
                className="form-control py-2 px-3 shadow-none" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                placeholder="Enter your email" 
                required 
                style={{ backgroundColor: '#fdfdfd', borderRadius: '10px' }}
            />
          </div>

          {/* Phone Number */}
          <div className="mb-3">
            <label className="form-label fw-semibold text-secondary small d-flex align-items-center">
                <FiPhone className="me-2" /> Phone Number
            </label>
            <input 
                type="tel" 
                className="form-control py-2 px-3 shadow-none" 
                value={phone} 
                onChange={(e) => setPhone(e.target.value)} 
                placeholder="Enter your phone number" 
                required 
                style={{ backgroundColor: '#fdfdfd', borderRadius: '10px' }}
            />
          </div>

          {/* Location/Address */}
          <div className="mb-3">
            <label className="form-label fw-semibold text-secondary small d-flex align-items-center">
                <FiMapPin className="me-2" /> Location
            </label>
            <input 
                type="text" 
                className="form-control py-2 px-3 shadow-none" 
                value={address} 
                onChange={(e) => setAddress(e.target.value)} 
                placeholder="City, State" 
                required 
                style={{ backgroundColor: '#fdfdfd', borderRadius: '10px' }}
            />
          </div>

          {/* Password */}
          <div className="mb-4">
            <label className="form-label fw-semibold text-secondary small d-flex align-items-center">
                <FiLock className="me-2" /> Password
            </label>
            <div className="position-relative">
              <input 
                type={showPassword ? 'text' : 'password'} 
                className="form-control py-2 px-3 shadow-none" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                placeholder="Create a password" 
                required 
                style={{ backgroundColor: '#fdfdfd', borderRadius: '10px', paddingRight: '45px' }}
              />
              <span 
                className="position-absolute top-50 end-0 translate-middle-y me-3 text-muted" 
                onClick={() => setShowPassword(!showPassword)}
                style={{ cursor: 'pointer' }}
              >
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </span>
            </div>
          </div>

          <button 
            type="submit" 
            className="btn w-100 py-2 fw-bold text-white shadow-sm mb-4" 
            style={{ backgroundColor: '#2d9d5d', borderRadius: '12px', fontSize: '1.1rem', transition: '0.3s' }}
          >
            Register
          </button>
        </form>

        <p className="text-center text-muted mb-0" style={{ fontSize: '0.95rem' }}>
          Already have an account? <Link to="/login" className="fw-bold text-decoration-none" style={{ color: '#2d9d5d' }}>Login here</Link>
        </p>
      </div>

      <Link to="/" className="mt-4 text-decoration-none text-secondary small">
        ← Back to Home
      </Link>
    </div>
  );
};

export default RegisterPage;