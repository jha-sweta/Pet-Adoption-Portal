import React, { useState, useEffect } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase/config';
import PetCard from '../components/PetCard';

const HomePage = ({ user }) => {
  const [allPets, setAllPets] = useState([]);
  const [filteredPets, setFilteredPets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPets = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'pets'));
        setAllPets(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (error) { console.error(error); } 
      finally { setLoading(false); }
    };
    fetchPets();
  }, []);

  if (loading) return <div className="text-center py-5"><div className="spinner-border text-success"></div></div>;

  return (
    <div className="container py-5">
      <h1 className="text-center fw-bold mb-5" style={{ color: '#2d9d5d' }}>Find Your New Friend</h1>
      <div className="row g-4">
        {allPets.map(pet => (
          <div key={pet.id} className="col-12 col-md-6 col-lg-3">
            <PetCard pet={pet} user={user} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default HomePage;