import { Link, useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase/config';
import toast from 'react-hot-toast';
// Removed duplicate Link import from here

const Navbar = ({ user }) => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast.success('Logged out successfully!');
      navigate('/login');
    } catch (error) {
      toast.error(error.message);
    }
  };

  const navStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1rem 2rem',
    background: '#f8f8f8',
    borderBottom: '1px solid #ddd',
  };

  const linkStyle = {
    margin: '0 10px',
    textDecoration: 'none',
    color: '#333',
    fontSize: '16px',
    fontWeight: '500'
  };

  const buttonStyle = {
    ...linkStyle,
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: 'red'
  };

  return (
    <nav style={navStyle}>
      <Link to="/" style={{ ...linkStyle, fontWeight: 'bold', fontSize: '1.2rem' }}>🐾 PetAdopt</Link>
      <div>
        <Link to="/" style={linkStyle}>Home</Link>
        {user ? (
          <>
            <Link to="/add-pet" style={linkStyle}>Add Pet</Link>
            <Link to="/my-pets" style={linkStyle}>My Pets</Link>
            <Link to="/my-requests" style={linkStyle}>My Requests</Link>
            <Link to="/requests-for-my-pets" style={linkStyle}>Incoming Requests</Link>
            <Link to="/wishlist" style={linkStyle}>Wishlist ❤️</Link>
            
            {/* Profile Link - Styled consistently */}
            <Link to="/profile" style={{...linkStyle, color: '#007bff'}}>Profile</Link>
            
            <button onClick={handleLogout} style={buttonStyle}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" style={linkStyle}>Login</Link>
            <Link to="/register" style={linkStyle}>Register</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;