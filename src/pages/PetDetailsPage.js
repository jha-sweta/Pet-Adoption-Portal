// import React, { useEffect, useState } from 'react';
// import { useParams, useNavigate } from 'react-router-dom';
// import { doc, getDoc, addDoc, collection, serverTimestamp, query, where, getDocs, deleteDoc } from 'firebase/firestore';
// import { db, auth } from '../firebase/config';
// import toast from 'react-hot-toast';
// import LoadingSpinner from '../components/LoadingSpinner';

// const PetDetailsPage = ({ user }) => {
//   const { id } = useParams();
//   const navigate = useNavigate();
//   const [pet, setPet] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [requestStatus, setRequestStatus] = useState(null);
//   const [requestId, setRequestId] = useState(null); // To allow cancellation
  
//   // Gallery ke liye state
//   const [mainImage, setMainImage] = useState('');

//   useEffect(() => {
//     const fetchPetAndStatus = async () => {
//       try {
//         // 1. Fetch Pet
//         const petDoc = await getDoc(doc(db, 'pets', id));
//         if (petDoc.exists()) {
//           const petData = petDoc.data();
//           setPet(petData);
//           setMainImage(petData.imageUrl); // Default main image
//         } else {
//           toast.error('Pet not found');
//           navigate('/');
//         }

//         // 2. Check Request Status
//         if (user) {
//           const q = query(
//             collection(db, 'adoptionRequests'), 
//             where('petId', '==', id),
//             where('userId', '==', user.uid)
//           );
//           const snapshot = await getDocs(q);
//           if (!snapshot.empty) {
//             const reqDoc = snapshot.docs[0];
//             setRequestStatus(reqDoc.data().status);
//             setRequestId(reqDoc.id);
//           }
//         }
//       } catch (error) {
//         console.error(error);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchPetAndStatus();
//   }, [id, user, navigate]);

//   const handleAdoptClick = async () => {
//     if (!user) {
//       toast.error('Please login to adopt');
//       navigate('/login');
//       return;
//     }
//     const confirm = window.confirm("Do you want to send an adoption request to the owner?");
//     if (confirm) {
//         try {
//             const docRef = await addDoc(collection(db, 'adoptionRequests'), {
//                 petId: id,
//                 petOwnerId: pet.addedBy,
//                 userId: user.uid,
//                 status: 'Pending',
//                 date: serverTimestamp()
//             });
//             setRequestStatus('Pending');
//             setRequestId(docRef.id);
//             toast.success('Request Sent Successfully!');
//         } catch (error) {
//             toast.error("Error sending request");
//         }
//     }
//   };

//   const handleCancelRequest = async () => {
//     if (window.confirm("Cancel adoption request?")) {
//         try {
//             await deleteDoc(doc(db, 'adoptionRequests', requestId));
//             setRequestStatus(null);
//             setRequestId(null);
//             toast.success("Request Cancelled");
//         } catch (error) {
//             toast.error("Failed to cancel");
//         }
//     }
//   };

//   if (loading) return <LoadingSpinner />;
//   if (!pet) return <div>Pet not found</div>;

//   return (
//     <div className="container mt-4">
//       <div className="card shadow-lg">
//         <div className="row g-0">
          
//           {/* LEFT SIDE: Image Gallery */}
//           <div className="col-md-6 p-3">
//             {/* Main Big Image */}
//             <div style={{ height: '400px', overflow: 'hidden', borderRadius: '10px', marginBottom: '10px' }}>
//               <img 
//                 src={mainImage} 
//                 className="img-fluid w-100 h-100" 
//                 alt={pet.name} 
//                 style={{ objectFit: 'cover' }}
//               />
//             </div>

//             {/* Thumbnails (Agar multiple images hain toh dikhao) */}
//             {pet.imageUrls && pet.imageUrls.length > 1 && (
//               <div className="d-flex gap-2 overflow-auto">
//                 {pet.imageUrls.map((url, index) => (
//                   <img 
//                     key={index}
//                     src={url}
//                     alt={`thumbnail-${index}`}
//                     onClick={() => setMainImage(url)} // Click karne par main image badal jayegi
//                     style={{ 
//                       width: '80px', 
//                       height: '80px', 
//                       objectFit: 'cover', 
//                       borderRadius: '5px', 
//                       cursor: 'pointer',
//                       border: mainImage === url ? '2px solid #007bff' : '1px solid #ddd'
//                     }}
//                   />
//                 ))}
//               </div>
//             )}
//           </div>

//           {/* RIGHT SIDE: Details */}
//           <div className="col-md-6">
//             <div className="card-body p-4">
//               <div className="d-flex justify-content-between align-items-center mb-3">
//                 <h2 className="card-title fw-bold text-primary display-5">{pet.name}</h2>
//                 <span className={`badge bg-${pet.status === 'Adopted' ? 'danger' : 'success'} fs-6`}>
//                   {pet.status}
//                 </span>
//               </div>
              
//               <p className="card-text fs-5 text-muted">{pet.description}</p>
              
//               <hr />
              
//               <div className="row mb-3">
//                 <div className="col-6 mb-2"><strong>🐶 Breed:</strong> {pet.breed}</div>
//                 <div className="col-6 mb-2"><strong>📅 Age:</strong> {pet.age}</div>
//                 <div className="col-6 mb-2"><strong>⚧ Gender:</strong> {pet.gender}</div>
//                 <div className="col-6 mb-2"><strong>💉 Vaccinated:</strong> {pet.vaccinated}</div>
//                 <div className="col-12 mt-2"><strong>👤 Owner:</strong> {pet.ownerName || 'Unknown'}</div>
//               </div>

//               <div className="mt-4 d-grid gap-2">
//                 {/* Logic for Buttons */}
//                 {user && user.uid === pet.addedBy ? (
//                     <button className="btn btn-secondary btn-lg" disabled>This is your pet</button>
//                 ) : pet.status === 'Adopted' ? (
//                     <button className="btn btn-danger btn-lg" disabled>Already Adopted</button>
//                 ) : requestStatus === 'Pending' ? (
//                     <div className="d-flex gap-2">
//                         <button className="btn btn-warning flex-grow-1" disabled>Request Pending...</button>
//                         <button className="btn btn-outline-danger" onClick={handleCancelRequest}>Cancel</button>
//                     </div>
//                 ) : requestStatus === 'Approved' ? (
//                     <button className="btn btn-success btn-lg" disabled>Request Approved! Check Contact Info.</button>
//                 ) : (
//                     <button onClick={handleAdoptClick} className="btn btn-primary btn-lg">Request to Adopt 🐾</button>
//                 )}
//               </div>

//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default PetDetailsPage;
import 'bootstrap/dist/css/bootstrap.min.css';
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, addDoc, collection, serverTimestamp, query, where, getDocs, deleteDoc } from 'firebase/firestore';
import { db, auth } from '../firebase/config';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';

const PetDetailsPage = ({ user }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [pet, setPet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [requestStatus, setRequestStatus] = useState(null);
  const [requestId, setRequestId] = useState(null); 
  const [mainImage, setMainImage] = useState('');

  useEffect(() => {
    const fetchPetAndStatus = async () => {
      try {
        const petDoc = await getDoc(doc(db, 'pets', id));
        if (petDoc.exists()) {
          const petData = petDoc.data();
          setPet(petData);
          setMainImage(petData.imageUrl);
        } else {
          toast.error('Pet not found');
          navigate('/');
        }

        if (user) {
          const q = query(
            collection(db, 'adoptionRequests'), 
            where('petId', '==', id),
            where('userId', '==', user.uid)
          );
          const snapshot = await getDocs(q);
          if (!snapshot.empty) {
            const reqDoc = snapshot.docs[0];
            setRequestStatus(reqDoc.data().status);
            setRequestId(reqDoc.id);
          }
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchPetAndStatus();
  }, [id, user, navigate]);

  const handleAdoptClick = async () => {
    if (!user) {
      toast.error('Please login to adopt');
      navigate('/login');
      return;
    }
    const confirm = window.confirm("Do you want to send an adoption request to the owner?");
    if (confirm) {
        try {
            const docRef = await addDoc(collection(db, 'adoptionRequests'), {
                petId: id,
                petOwnerId: pet.addedBy,
                userId: user.uid,
                status: 'Pending',
                date: serverTimestamp()
            });
            setRequestStatus('Pending');
            setRequestId(docRef.id);
            toast.success('Request Sent Successfully!');
        } catch (error) {
            toast.error("Error sending request");
        }
    }
  };

  const handleCancelRequest = async () => {
    if (window.confirm("Cancel adoption request?")) {
        try {
            await deleteDoc(doc(db, 'adoptionRequests', requestId));
            setRequestStatus(null);
            setRequestId(null);
            toast.success("Request Cancelled");
        } catch (error) {
            toast.error("Failed to cancel");
        }
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!pet) return <div className="text-center py-5">Pet not found</div>;

  return (
    <div className="container py-5">
      <div className="card shadow-sm border-0 mx-auto" style={{ maxWidth: '1000px', borderRadius: '15px', overflow: 'hidden' }}>
        <div className="row g-0">
          
          {/* LEFT SIDE: Image Gallery */}
          <div className="col-lg-6 p-4">
            <div className="shadow-sm mb-3" style={{ height: '450px', borderRadius: '15px', overflow: 'hidden' }}>
              <img 
                src={mainImage} 
                className="w-100 h-100" 
                alt={pet.name} 
                style={{ objectFit: 'cover' }}
              />
            </div>

            {pet.imageUrls && pet.imageUrls.length > 1 && (
              <div className="d-flex gap-3 overflow-auto pb-2 px-1">
                {pet.imageUrls.map((url, index) => (
                  <img 
                    key={index}
                    src={url}
                    alt={`thumbnail-${index}`}
                    onClick={() => setMainImage(url)}
                    style={{ 
                      width: '85px', 
                      height: '85px', 
                      objectFit: 'cover', 
                      borderRadius: '10px', 
                      cursor: 'pointer',
                      transition: '0.3s',
                      border: mainImage === url ? '3px solid #2d9d5d' : '2px solid transparent'
                    }}
                  />
                ))}
              </div>
            )}
          </div>

          {/* RIGHT SIDE: Details */}
          <div className="col-lg-6">
            <div className="card-body p-4 p-md-5 d-flex flex-column h-100">
              <div className="d-flex justify-content-between align-items-start mb-2">
                <h1 className="fw-bold display-6 mb-0" style={{ color: '#2d9d5d' }}>{pet.name}</h1>
                <span className={`badge rounded-pill px-3 py-2 fs-6 bg-${pet.status === 'Adopted' ? 'secondary' : 'success'}`}>
                  {pet.status}
                </span>
              </div>
              
              <p className="fs-6 text-muted mb-4" style={{ lineHeight: '1.6' }}>{pet.description}</p>
              
              <div className="row border-top pt-4 g-4 mb-auto">
                <div className="col-6">
                  <div className="d-flex align-items-center">
                    <span className="fs-3 me-3">🐶</span>
                    <div>
                      <small className="text-muted d-block">Breed</small>
                      <span className="fw-semibold">{pet.breed}</span>
                    </div>
                  </div>
                </div>
                <div className="col-6">
                  <div className="d-flex align-items-center">
                    <span className="fs-3 me-3">📅</span>
                    <div>
                      <small className="text-muted d-block">Age</small>
                      <span className="fw-semibold">{pet.age}</span>
                    </div>
                  </div>
                </div>
                <div className="col-6">
                  <div className="d-flex align-items-center">
                    <span className="fs-3 me-3">⚧</span>
                    <div>
                      <small className="text-muted d-block">Gender</small>
                      <span className="fw-semibold">{pet.gender}</span>
                    </div>
                  </div>
                </div>
                <div className="col-6">
                  <div className="d-flex align-items-center">
                    <span className="fs-3 me-3">💉</span>
                    <div>
                      <small className="text-muted d-block">Vaccinated</small>
                      <span className="fw-semibold">{pet.vaccinated}</span>
                    </div>
                  </div>
                </div>
                <div className="col-12 border-top pt-3 mt-4">
                  <div className="d-flex align-items-center">
                    <span className="fs-3 me-3">👤</span>
                    <div>
                      <small className="text-muted d-block">Owner</small>
                      <span className="fw-semibold text-dark">{pet.ownerName || 'John Doe'}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-5 d-grid">
                {user && user.uid === pet.addedBy ? (
                    <button className="btn btn-secondary btn-lg py-3 rounded-3" disabled>This is your pet</button>
                ) : pet.status === 'Adopted' ? (
                    <button className="btn btn-secondary btn-lg py-3 rounded-3" disabled>Already Adopted</button>
                ) : requestStatus === 'Pending' ? (
                    <div className="d-flex gap-2">
                        <button className="btn btn-warning flex-grow-1 fw-bold text-white py-3 rounded-3" disabled>Request Pending...</button>
                        <button className="btn btn-outline-danger px-4" onClick={handleCancelRequest}>Cancel</button>
                    </div>
                ) : requestStatus === 'Approved' ? (
                    <button className="btn btn-success btn-lg py-3 rounded-3 fw-bold" disabled>Approved! Check Inbox 🐾</button>
                ) : (
                    <button 
                      onClick={handleAdoptClick} 
                      className="btn btn-success btn-lg py-3 rounded-3 fw-bold d-flex align-items-center justify-content-center shadow-sm"
                      style={{ backgroundColor: '#2d9d5d', border: 'none' }}
                    >
                      Request to Adopt <span className="ms-2">🐾</span>
                    </button>
                )}
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PetDetailsPage;