import React from 'react';
import { Link } from 'react-router-dom';
import { doc, updateDoc, arrayUnion, arrayRemove, getDoc } from 'firebase/firestore';
import { db, auth } from '../firebase/config';
import toast from 'react-hot-toast';

const PetCard = ({ pet, user }) => {
  const [isWishlisted, setIsWishlisted] = React.useState(false);

  React.useEffect(() => {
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
  
  const handleWishlist = async () => {
    if (!user) {
      toast.error('Please login to add to wishlist!');
      return;
    }
    const userRef = doc(db, 'users', user.uid);
    try {
      if (isWishlisted) {
        await updateDoc(userRef, {
          wishlist: arrayRemove(pet.id)
        });
        toast.success(`${pet.name} removed from wishlist!`);
      } else {
        await updateDoc(userRef, {
          wishlist: arrayUnion(pet.id)
        });
        toast.success(`${pet.name} added to wishlist!`);
      }
      setIsWishlisted(!isWishlisted);
    } catch (error) {
      toast.error('Failed to update wishlist.');
    }
  };

  const cardStyle = {
    border: '1px solid #ddd',
    borderRadius: '8px',
    padding: '16px',
    width: '250px',
    textAlign: 'center',
    position: 'relative',
  };

  const imgStyle = {
    width: '100%',
    height: '150px',
    objectFit: 'cover',
    borderRadius: '4px',
  };
  
  const wishlistBtnStyle = {
      position: 'absolute',
      top: '10px',
      right: '10px',
      background: 'none',
      border: 'none',
      fontSize: '1.5rem',
      cursor: 'pointer'
  };

  return (
    <div style={cardStyle}>
      <img src={pet.imageUrl} alt={pet.name} style={imgStyle} />
      <h3>{pet.name}</h3>
      <p>{pet.breed}</p>
      <Link to={`/pet/${pet.id}`}>View Details</Link>
      {user && (
          <button onClick={handleWishlist} style={wishlistBtnStyle}>
            {isWishlisted ? '❤️' : '🤍'}
          </button>
      )}
    </div>
  );
};

export default PetCard;