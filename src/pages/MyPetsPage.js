import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs, deleteDoc, doc, getCountFromServer } from 'firebase/firestore';
import { db, auth } from '../firebase/config';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

const MyPetsPage = () => {
  const [myPets, setMyPets] = useState([]);
  const [loading, setLoading] = useState(true);

  // This function is now more powerful
  const fetchMyPets = async () => {
    if (!auth.currentUser) return;
    setLoading(true);
    try {
      const petsQuery = query(collection(db, 'pets'), where('addedBy', '==', auth.currentUser.uid));
      const petsSnapshot = await getDocs(petsQuery);

      // For each pet, fetch the count of pending adoption requests
      const petsData = await Promise.all(
        petsSnapshot.docs.map(async (petDoc) => {
          const pet = { id: petDoc.id, ...petDoc.data() };

          const requestsQuery = query(
            collection(db, 'adoptionRequests'),
            where('petId', '==', pet.id),
            where('status', '==', 'Pending')
          );
          const requestsSnapshot = await getCountFromServer(requestsQuery);
          pet.pendingRequests = requestsSnapshot.data().count;
          return pet;
        })
      );
      
      setMyPets(petsData);
    } catch (error) {
      toast.error("Failed to fetch your pets.");
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    fetchMyPets();
  }, []);

  const handleDelete = async (petId) => {
    if (window.confirm('Are you sure you want to delete this listing?')) {
        try {
            await deleteDoc(doc(db, 'pets', petId));
            toast.success('Pet listing deleted.');
            fetchMyPets(); // Refresh the list
        } catch (error) {
            toast.error('Failed to delete pet.');
        }
    }
  };

  if (loading) return <div>Loading your pets...</div>;

  return (
    <div className="my-pets-container">
      <div className="my-pets-header">
        <h2>My Pet Listings</h2>
        <Link to="/add-pet" className="btn-add-pet">Add New Pet</Link>
      </div>

      {myPets.length > 0 ? (
        <div className="pet-grid">
          {myPets.map(pet => (
            <div key={pet.id} className="my-pet-card">
              <span className={`status-badge status-${pet.status?.toLowerCase() || 'available'}`}>
                {pet.status || 'Available'}
              </span>
              <img src={pet.imageUrl} alt={pet.name} />
              <div className="my-pet-card-info">
                <h3>{pet.name}</h3>
                <p className="request-count">{pet.pendingRequests} pending request(s)</p>
                <div className="my-pet-card-actions">
                  {/* 3. Change the button to a Link */}
                  <Link to={`/edit-pet/${pet.id}`} className="btn-edit">Edit</Link>
                  <button onClick={() => handleDelete(pet.id)} className="btn-delete">Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="no-pets-message">
          <p>You haven't added any pets for adoption yet.</p>
          <Link to="/add-pet" className="btn-add-pet">List Your First Pet</Link>
        </div>
      )}
    </div>
  );
};

export default MyPetsPage;