// import { Link, useNavigate } from 'react-router-dom';
// import { signOut } from 'firebase/auth';
// import { auth } from '../firebase/config';
// import toast from 'react-hot-toast';
// // Removed duplicate Link import from here

// const Navbar = ({ user }) => {
//   const navigate = useNavigate();

//   const handleLogout = async () => {
//     try {
//       await signOut(auth);
//       toast.success('Logged out successfully!');
//       navigate('/login');
//     } catch (error) {
//       toast.error(error.message);
//     }
//   };

//   const navStyle = {
//     display: 'flex',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     padding: '1rem 2rem',
//     background: '#f8f8f8',
//     borderBottom: '1px solid #ddd',
//   };

//   const linkStyle = {
//     margin: '0 10px',
//     textDecoration: 'none',
//     color: '#333',
//     fontSize: '16px',
//     fontWeight: '500'
//   };

//   const buttonStyle = {
//     ...linkStyle,
//     background: 'none',
//     border: 'none',
//     cursor: 'pointer',
//     color: 'red'
//   };

//   return (
//     <nav style={navStyle}>
//       <Link to="/" style={{ ...linkStyle, fontWeight: 'bold', fontSize: '1.2rem' }}>🐾 PetAdopt</Link>
//       <div>
//         <Link to="/" style={linkStyle}>Home</Link>
//         {user ? (
//           <>
//             <Link to="/add-pet" style={linkStyle}>Add Pet</Link>
//             <Link to="/my-pets" style={linkStyle}>My Pets</Link>
//             <Link to="/my-requests" style={linkStyle}>My Requests</Link>
//             <Link to="/requests-for-my-pets" style={linkStyle}>Incoming Requests</Link>
//             <Link to="/wishlist" style={linkStyle}>Wishlist ❤️</Link>
            
//             {/* Profile Link - Styled consistently */}
//             <Link to="/profile" style={{...linkStyle, color: '#007bff'}}>Profile</Link>
            
//             <button onClick={handleLogout} style={buttonStyle}>Logout</button>
//           </>
//         ) : (
//           <>
//             <Link to="/login" style={linkStyle}>Login</Link>
//             <Link to="/register" style={linkStyle}>Register</Link>
//           </>
//         )}
//       </div>
//     </nav>
//   );
// };

// export default Navbar;

import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase/config';
import toast from 'react-hot-toast';
import { 
  FiHome, 
  FiPlusCircle, 
  FiList, 
  FiFileText, 
  FiInbox, 
  FiHeart, 
  FiUser, 
  FiLogOut 
} from 'react-icons/fi';

const Navbar = ({ user }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast.success('Logged out successfully!');
      navigate('/login');
    } catch (error) {
      toast.error(error.message);
    }
  };

  // Helper to determine active link styling
  const getLinkStyle = (path) => {
    const isActive = location.pathname === path;
    return {
      display: 'flex',
      alignItems: 'center',
      padding: '8px 16px',
      margin: '0 5px',
      textDecoration: 'none',
      fontSize: '15px',
      fontWeight: '500',
      borderRadius: '10px',
      transition: '0.3s',
      color: isActive ? '#fff' : '#666',
      backgroundColor: isActive ? '#2d9d5d' : 'transparent',
    };
  };

  return (
    <nav className="navbar navbar-expand-lg bg-white border-bottom sticky-top py-2 px-4 shadow-sm">
      <div className="container-fluid">
        {/* Brand Logo */}
        <Link to="/" className="navbar-brand d-flex align-items-center" style={{ color: '#2d9d5d', fontWeight: 'bold' }}>
          <img src="https://cdn-icons-png.flaticon.com/512/616/616408.png" alt="logo" style={{ width: '32px', marginRight: '10px' }} />
          <span style={{ fontSize: '1.4rem' }}>PetAdopt</span>
        </Link>

        {/* Navigation Links */}
        <div className="d-flex align-items-center ms-auto flex-wrap">
          <Link to="/" style={getLinkStyle('/')}>
            <FiHome className="me-2" /> Home
          </Link>

          {user ? (
            <>
              <Link to="/add-pet" style={getLinkStyle('/add-pet')}>
                <FiPlusCircle className="me-2" /> Add Pet
              </Link>
              <Link to="/my-pets" style={getLinkStyle('/my-pets')}>
                <FiList className="me-2" /> My Pets
              </Link>
              <Link to="/my-requests" style={getLinkStyle('/my-requests')}>
                <FiFileText className="me-2" /> My Requests
              </Link>
              <Link to="/requests-for-my-pets" style={getLinkStyle('/requests-for-my-pets')}>
                <FiInbox className="me-2" /> Incoming
              </Link>
              <Link to="/wishlist" style={getLinkStyle('/wishlist')}>
                <FiHeart className="me-2" /> Wishlist
              </Link>
              <Link to="/profile" style={getLinkStyle('/profile')}>
                <FiUser className="me-2" /> Profile
              </Link>
              
              <button 
                onClick={handleLogout} 
                style={{
                  ...getLinkStyle(null),
                  color: '#e74c3c',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                <FiLogOut className="me-2" /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" style={getLinkStyle('/login')}>Login</Link>
              <Link to="/register" style={getLinkStyle('/register')}>Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;