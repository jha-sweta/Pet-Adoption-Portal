// import React, { useState, useEffect } from 'react';
// import { collection, query, where, getDocs, deleteDoc, doc, getCountFromServer } from 'firebase/firestore';
// import { db, auth } from '../firebase/config';
// import toast from 'react-hot-toast';
// import { Link } from 'react-router-dom';

// const MyPetsPage = () => {
//   const [myPets, setMyPets] = useState([]);
//   const [loading, setLoading] = useState(true);

//   // This function is now more powerful
//   const fetchMyPets = async () => {
//     if (!auth.currentUser) return;
//     setLoading(true);
//     try {
//       const petsQuery = query(collection(db, 'pets'), where('addedBy', '==', auth.currentUser.uid));
//       const petsSnapshot = await getDocs(petsQuery);

//       // For each pet, fetch the count of pending adoption requests
//       const petsData = await Promise.all(
//         petsSnapshot.docs.map(async (petDoc) => {
//           const pet = { id: petDoc.id, ...petDoc.data() };

//           const requestsQuery = query(
//             collection(db, 'adoptionRequests'),
//             where('petId', '==', pet.id),
//             where('status', '==', 'Pending')
//           );
//           const requestsSnapshot = await getCountFromServer(requestsQuery);
//           pet.pendingRequests = requestsSnapshot.data().count;
//           return pet;
//         })
//       );
      
//       setMyPets(petsData);
//     } catch (error) {
//       toast.error("Failed to fetch your pets.");
//     } finally {
//       setLoading(false);
//     }
//   };
  
//   useEffect(() => {
//     fetchMyPets();
//   }, []);

//   const handleDelete = async (petId) => {
//     if (window.confirm('Are you sure you want to delete this listing?')) {
//         try {
//             await deleteDoc(doc(db, 'pets', petId));
//             toast.success('Pet listing deleted.');
//             fetchMyPets(); // Refresh the list
//         } catch (error) {
//             toast.error('Failed to delete pet.');
//         }
//     }
//   };

//   if (loading) return <div>Loading your pets...</div>;

//   return (
//     <div className="my-pets-container">
//       <div className="my-pets-header">
//         <h2>My Pet Listings</h2>
//         <Link to="/add-pet" className="btn-add-pet">Add New Pet</Link>
//       </div>

//       {myPets.length > 0 ? (
//         <div className="pet-grid">
//           {myPets.map(pet => (
//             <div key={pet.id} className="my-pet-card">
//               <span className={`status-badge status-${pet.status?.toLowerCase() || 'available'}`}>
//                 {pet.status || 'Available'}
//               </span>
//               <img src={pet.imageUrl} alt={pet.name} />
//               <div className="my-pet-card-info">
//                 <h3>{pet.name}</h3>
//                 <p className="request-count">{pet.pendingRequests} pending request(s)</p>
//                 <div className="my-pet-card-actions">
//                   {/* 3. Change the button to a Link */}
//                   <Link to={`/edit-pet/${pet.id}`} className="btn-edit">Edit</Link>
//                   <button onClick={() => handleDelete(pet.id)} className="btn-delete">Delete</button>
//                 </div>
//               </div>
//             </div>
//           ))}
//         </div>
//       ) : (
//         <div className="no-pets-message">
//           <p>You haven't added any pets for adoption yet.</p>
//           <Link to="/add-pet" className="btn-add-pet">List Your First Pet</Link>
//         </div>
//       )}
//     </div>
//   );
// };

// export default MyPetsPage;
import 'bootstrap/dist/css/bootstrap.min.css';
import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs, deleteDoc, doc, getCountFromServer } from 'firebase/firestore';
import { db, auth } from '../firebase/config';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { FiEdit2, FiTrash2, FiPlus, FiBell } from 'react-icons/fi';

const MyPetsPage = () => {
  const [myPets, setMyPets] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchMyPets = async () => {
    if (!auth.currentUser) return;
    setLoading(true);
    try {
      const petsQuery = query(collection(db, 'pets'), where('addedBy', '==', auth.currentUser.uid));
      const petsSnapshot = await getDocs(petsQuery);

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
            fetchMyPets();
        } catch (error) {
            toast.error('Failed to delete pet.');
        }
    }
  };

  if (loading) return (
    <div className="d-flex justify-content-center align-items-center" style={{ height: '80vh' }}>
      <div className="spinner-border text-success" role="status"></div>
    </div>
  );

  return (
    <div className="container-fluid p-0" style={{ backgroundColor: '#f8f9fa', minHeight: '100vh' }}>
      
      {/* Green Header Section */}
      <div className="py-5 px-4 text-white mb-4" style={{ backgroundColor: '#2d9d5d' }}>
        <div className="container d-flex justify-content-between align-items-center">
          <div>
            <h1 className="fw-bold mb-1 d-flex align-items-center">
              <img src="https://cdn-icons-png.flaticon.com/512/616/616408.png" alt="icon" style={{ width: '40px', filter: 'invert(1)', marginRight: '15px' }} />
              My Pet Listings
            </h1>
            <p className="mb-0 opacity-75">Manage your pet adoption listings</p>
          </div>
          <Link to="/add-pet" className="btn btn-light text-success fw-bold px-4 py-2 d-flex align-items-center shadow-sm" style={{ borderRadius: '10px' }}>
            <FiPlus className="me-2" /> Add New Pet
          </Link>
        </div>
      </div>

      <div className="container pb-5">
        {myPets.length > 0 ? (
          <div className="row g-4">
            {myPets.map(pet => (
              <div key={pet.id} className="col-12 col-md-6 col-lg-4">
                <div className="card h-100 border-0 shadow-sm overflow-hidden" style={{ borderRadius: '15px' }}>
                  
                  {/* Image with Status Badge */}
                  <div className="position-relative">
                    <img 
                      src={pet.imageUrl || 'https://via.placeholder.com/400x300'} 
                      alt={pet.name} 
                      className="card-img-top" 
                      style={{ height: '240px', objectFit: 'cover' }} 
                    />
                    <span 
                      className="position-absolute top-0 end-0 m-3 badge px-3 py-2 fw-bold"
                      style={{ 
                        backgroundColor: pet.status === 'Adopted' ? '#6c757d' : '#2ecc71',
                        borderRadius: '20px',
                        fontSize: '0.8rem'
                      }}
                    >
                      {pet.status || 'Available'}
                    </span>
                  </div>

                  <div className="card-body p-4">
                    <h3 className="fw-bold mb-1" style={{ color: '#333' }}>{pet.name}</h3>
                    <p className="text-muted mb-3 small">{pet.breed || 'Unknown Breed'}</p>
                    
                    {/* Pending Request Indicator */}
                    <div 
                      className="d-flex align-items-center p-2 mb-4 rounded-3" 
                      style={{ backgroundColor: '#f0fdf4', color: '#166534', fontSize: '0.9rem' }}
                    >
                      <FiBell className="me-2" />
                      <span className="fw-semibold">{pet.pendingRequests} pending request{pet.pendingRequests !== 1 ? 's' : ''}</span>
                    </div>

                    {/* Action Buttons */}
                    <div className="d-flex gap-2">
                      <Link 
                        to={`/edit-pet/${pet.id}`} 
                        className="btn btn-outline-secondary flex-grow-1 d-flex align-items-center justify-content-center py-2"
                        style={{ borderRadius: '8px', fontSize: '0.95rem' }}
                      >
                        <FiEdit2 className="me-2" /> Edit
                      </Link>
                      <button 
                        onClick={() => handleDelete(pet.id)} 
                        className="btn btn-danger d-flex align-items-center justify-content-center"
                        style={{ width: '45px', borderRadius: '8px' }}
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-5 bg-white rounded-4 shadow-sm mx-auto" style={{ maxWidth: '600px' }}>
            <div className="display-1 text-muted mb-4 opacity-25">🐾</div>
            <h3 className="fw-bold">No Listings Yet</h3>
            <p className="text-muted mb-4 px-4">You haven't added any pets for adoption. Share the love and list your first pet today!</p>
            <Link to="/add-pet" className="btn btn-success px-5 py-3 fw-bold shadow-sm" style={{ backgroundColor: '#2d9d5d', borderRadius: '12px' }}>
              List Your First Pet
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyPetsPage;