import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { doc, updateDoc, arrayUnion, arrayRemove, getDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import toast from 'react-hot-toast';

const PetCard = ({ pet, user }) => {
  const [isWishlisted, setIsWishlisted] = useState(false);

  useEffect(() => {
    const checkWishlist = async () => {
      if (user) {
        const userRef = doc(db, 'users', user.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists() && userSnap.data().wishlist?.includes(pet.id)) {
          setIsWishlisted(true);
        }
      }
    };
    checkWishlist();
  }, [user, pet.id]);
  
  const handleWishlist = async (e) => {
    e.preventDefault(); 
    if (!user) {
      toast.error('Please login to add to wishlist!');
      return;
    }
    const userRef = doc(db, 'users', user.uid);
    try {
      if (isWishlisted) {
        await updateDoc(userRef, { wishlist: arrayRemove(pet.id) });
        toast.success(`${pet.name} removed from wishlist!`);
      } else {
        await updateDoc(userRef, { wishlist: arrayUnion(pet.id) });
        toast.success(`${pet.name} added to wishlist!`);
      }
      setIsWishlisted(!isWishlisted);
    } catch (error) {
      toast.error('Failed to update wishlist.');
    }
  };

  // Pehle jaisa simple style object
  const wishlistBtnStyle = {
    position: 'absolute',
    top: '10px',
    right: '10px',
    background: 'none',
    border: 'none',
    fontSize: '1.5rem',
    cursor: 'pointer',
    zIndex: 10
  };

  return (
    <div className="card h-100 border-0 shadow-sm overflow-hidden position-relative" style={{ borderRadius: '15px', border: '1px solid #ddd' }}>
      
      {/* Wishlist Button - Pehle jaisa Emoji based */}
      {user && (
        <button onClick={handleWishlist} style={wishlistBtnStyle}>
          {isWishlisted ? '❤️' : '🤍'}
        </button>
      )}

      {/* Available Badge */}
      <div className="position-absolute top-0 start-0 p-2">
        <span className="badge bg-success" style={{ borderRadius: '6px' }}>
          {pet.status || 'Available'}
        </span>
      </div>

      <Link to={`/pet/${pet.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
        <img 
          src={pet.imageUrl || 'https://via.placeholder.com/300x200'} 
          alt={pet.name} 
          style={{ width: '100%', height: '200px', objectFit: 'cover' }} 
        />
        
        <div className="card-body p-3 text-start">
          <h3 className="fw-bold mb-1" style={{ fontSize: '1.25rem' }}>{pet.name}</h3>
          <p className="text-muted mb-2">{pet.breed}</p>
          <div className="d-flex text-muted small border-top pt-2 mt-2">
             <span className="me-3">{pet.age}</span>
             <span className="border-start ps-3">{pet.gender}</span>
          </div>
        </div>
      </Link>
    </div>
  );
};

export default PetCard;