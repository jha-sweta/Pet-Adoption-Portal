// import React, { useState, useEffect } from 'react';
// import { collection, query, where, getDocs, doc, updateDoc, getDoc } from 'firebase/firestore';
// import { db, auth } from '../firebase/config';
// import toast from 'react-hot-toast';
// import { useNavigate } from 'react-router-dom';

// const RequestsForMyPetsPage = () => {
//   const [requests, setRequests] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const navigate = useNavigate(); // Initialize navigate hook

//   // This function now fetches all necessary data at once
//   const fetchRequests = async () => {
//     if (!auth.currentUser) {
//       setLoading(false);
//       return;
//     }
//     setLoading(true);
//     try {
//       const q = query(collection(db, 'adoptionRequests'), where('petOwnerId', '==', auth.currentUser.uid));
//       const querySnapshot = await getDocs(q);

//       const requestsData = await Promise.all(querySnapshot.docs.map(async (requestDoc) => {
//           const request = { id: requestDoc.id, ...requestDoc.data() };
          
//           const petDoc = await getDoc(doc(db, 'pets', request.petId));
//           if (petDoc.exists()) {
//             request.petDetails = petDoc.data();
//           }

//           const userDoc = await getDoc(doc(db, 'users', request.userId));
//           if (userDoc.exists()) {
//             request.requesterDetails = userDoc.data();
//           }

//           return request;
//         }));
//       setRequests(requestsData);
//     } catch (error) {
//       toast.error("Failed to fetch requests.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchRequests();
//   }, []);

//   // This function is now updated to handle the pet's status
//   const handleStatusChange = async (requestId, petId, newStatus) => {
//     try {
//         const requestRef = doc(db, 'adoptionRequests', requestId);
//         await updateDoc(requestRef, { status: newStatus });
        
//         // **NEW LOGIC**: If request is approved, update the pet's status to 'Adopted'
//         if (newStatus === 'Approved') {
//             const petRef = doc(db, 'pets', petId);
//             await updateDoc(petRef, { status: 'Adopted' });
//             toast.success('Pet status updated to Adopted!');
//         }

//         toast.success(`Request ${newStatus.toLowerCase()}.`);
//         fetchRequests(); // Refresh the list
//     } catch (error) {
//         toast.error('Failed to update status.');
//     }
//   };

//   if (loading) return <div>Loading incoming requests...</div>;

//   return (
//     <div className="requests-container">
//       <h2>Adoption Requests for My Pets</h2>
//       {requests.length > 0 ? (
//         requests.map(req => (
//           <div key={req.id} className="request-card">
//             <div className="request-card-pet-info">
//               <img src={req.petDetails?.imageUrl} alt={req.petDetails?.name} />
//               <div>
//                 <h3>Request for {req.petDetails?.name}</h3>
//                 <p>From: <strong>{req.requesterDetails?.name}</strong></p>
//               </div>
//             </div>
//             <div className="request-card-status">
//               <span className={`status-${req.status.toLowerCase()}`}>{req.status}</span>
//             </div>
            
//             {/* Actions Section with Chat Button */}
//             <div className="request-card-actions" style={{ marginTop: '10px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
//                 {/* Chat Button - Always Visible */}
//                 <button 
//                   onClick={() => navigate(`/chat/${req.id}`)} 
//                   style={{ backgroundColor: '#17a2b8', border: 'none', padding: '8px 16px', borderRadius: '4px', color: 'white', cursor: 'pointer' }}
//                 >
//                   💬 Chat
//                 </button>

//                 {req.status === 'Pending' && (
//                   <>
//                       {/* Pass petId to the handler */}
//                       <button onClick={() => handleStatusChange(req.id, req.petId, 'Approved')} className="btn-approve">Approve</button>
//                       <button onClick={() => handleStatusChange(req.id, req.petId, 'Rejected')} className="btn-reject">Reject</button>
//                   </>
//                 )}
//             </div>

//             {req.status === 'Approved' && req.requesterDetails && (
//               <div className="contact-details">
//                 <h4>Adopter's Contact Info:</h4>
//                 <p><strong>Name:</strong> {req.requesterDetails.name || 'Not Provided'}</p>
//                 <p><strong>Email:</strong> {req.requesterDetails.email || 'Not Provided'}</p>
//                 <p><strong>Phone:</strong> {req.requesterDetails.phone || 'Not Provided'}</p>
//                 <p><strong>Address:</strong> {req.requesterDetails.address || 'Not Provided'}</p>
//               </div>
//             )}
//           </div>
//         ))
//       ) : (
//         <p>No one has requested to adopt your pets yet.</p>
//       )}
//     </div>
//   );
// };

// export default RequestsForMyPetsPage;
import 'bootstrap/dist/css/bootstrap.min.css';
import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs, doc, updateDoc, getDoc } from 'firebase/firestore';
import { db, auth } from '../firebase/config';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { FiMessageCircle, FiCheck, FiX, FiUser, FiMail, FiPhone, FiMapPin } from 'react-icons/fi';

const RequestsForMyPetsPage = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchRequests = async () => {
    if (!auth.currentUser) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const q = query(collection(db, 'adoptionRequests'), where('petOwnerId', '==', auth.currentUser.uid));
      const querySnapshot = await getDocs(q);

      const requestsData = await Promise.all(querySnapshot.docs.map(async (requestDoc) => {
          const request = { id: requestDoc.id, ...requestDoc.data() };
          
          const petDoc = await getDoc(doc(db, 'pets', request.petId));
          if (petDoc.exists()) {
            request.petDetails = petDoc.data();
          }

          const userDoc = await getDoc(doc(db, 'users', request.userId));
          if (userDoc.exists()) {
            request.requesterDetails = userDoc.data();
          }

          return request;
        }));
      setRequests(requestsData);
    } catch (error) {
      toast.error("Failed to fetch requests.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleStatusChange = async (requestId, petId, newStatus) => {
    try {
        const requestRef = doc(db, 'adoptionRequests', requestId);
        await updateDoc(requestRef, { status: newStatus });
        
        if (newStatus === 'Approved') {
            const petRef = doc(db, 'pets', petId);
            await updateDoc(petRef, { status: 'Adopted' });
            toast.success('Pet status updated to Adopted!');
        }

        toast.success(`Request ${newStatus.toLowerCase()}.`);
        fetchRequests();
    } catch (error) {
        toast.error('Failed to update status.');
    }
  };

  if (loading) return (
    <div className="d-flex justify-content-center align-items-center" style={{ height: '80vh' }}>
      <div className="spinner-border text-success" role="status"></div>
    </div>
  );

  return (
    <div className="container py-5" style={{ minHeight: '100vh', backgroundColor: '#fcfcfc' }}>
      <h2 className="fw-bold mb-4" style={{ color: '#4a3636' }}>Adoption Requests for My Pets</h2>
      
      {requests.length > 0 ? (
        <div className="d-flex flex-column gap-4">
          {requests.map(req => (
            <div key={req.id} className="card border-0 shadow-sm overflow-hidden" style={{ borderRadius: '15px' }}>
              <div className="row g-0">
                
                {/* Pet Image */}
                <div className="col-12 col-md-2">
                  <img 
                    src={req.petDetails?.imageUrl || 'https://via.placeholder.com/150'} 
                    className="img-fluid h-100 w-100" 
                    alt={req.petDetails?.name} 
                    style={{ objectFit: 'cover', minHeight: '150px' }}
                  />
                </div>

                {/* Info and Actions */}
                <div className="col-12 col-md-10 p-4 d-flex flex-column justify-content-center position-relative">
                  
                  {/* Status Badge */}
                  <span className={`badge position-absolute top-0 end-0 m-3 px-3 py-2`} style={{ 
                    borderRadius: '10px',
                    fontSize: '0.8rem',
                    backgroundColor: 
                      req.status === 'Approved' ? '#2ecc71' : 
                      req.status === 'Rejected' ? '#e74c3c' : '#f39c12'
                  }}>
                    {req.status}
                  </span>

                  <div>
                    <h3 className="fw-bold mb-1" style={{ fontSize: '1.25rem' }}>Request for {req.petDetails?.name || 'Pet Name'}</h3>
                    <p className="text-muted small mb-3">
                      From: <strong className="text-dark">{req.requesterDetails?.name || 'Unknown User'}</strong>
                    </p>

                    <div className="d-flex gap-2 mb-3 flex-wrap">
                      <button 
                        onClick={() => navigate(`/chat/${req.id}`)} 
                        className="btn btn-light border d-flex align-items-center px-3"
                        style={{ borderRadius: '8px', fontSize: '0.9rem' }}
                      >
                        <FiMessageCircle className="me-2" /> Chat
                      </button>

                      {req.status === 'Pending' && (
                        <>
                          <button 
                            onClick={() => handleStatusChange(req.id, req.petId, 'Approved')} 
                            className="btn text-white d-flex align-items-center px-3"
                            style={{ backgroundColor: '#2ecc71', borderRadius: '8px', fontSize: '0.9rem' }}
                          >
                            <FiCheck className="me-2" /> Approve
                          </button>
                          <button 
                            onClick={() => handleStatusChange(req.id, req.petId, 'Rejected')} 
                            className="btn text-white d-flex align-items-center px-3"
                            style={{ backgroundColor: '#e74c3c', borderRadius: '8px', fontSize: '0.9rem' }}
                          >
                            <FiX className="me-2" /> Reject
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Adopter Contact Section - Only for Approved */}
                  {req.status === 'Approved' && req.requesterDetails && (
                    <div className="mt-2 p-3 rounded-3 shadow-sm" style={{ backgroundColor: '#f0fdf4', border: '1px solid #dcfce7' }}>
                      <h5 className="fw-bold small mb-3 text-success text-uppercase" style={{ letterSpacing: '0.5px' }}>Adopter's Contact Info</h5>
                      <div className="row g-2 text-muted" style={{ fontSize: '0.9rem' }}>
                        <div className="col-md-6 d-flex align-items-center text-dark"><FiUser className="me-2 text-success" /> {req.requesterDetails.name || 'Not Provided'}</div>
                        <div className="col-md-6 d-flex align-items-center text-dark"><FiMail className="me-2 text-success" /> {req.requesterDetails.email || 'Not Provided'}</div>
                        <div className="col-md-6 d-flex align-items-center text-dark"><FiPhone className="me-2 text-success" /> {req.requesterDetails.phone || 'Not Provided'}</div>
                        <div className="col-md-6 d-flex align-items-center text-dark"><FiMapPin className="me-2 text-success" /> {req.requesterDetails.address || 'Not Provided'}</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-5 bg-white rounded-4 shadow-sm">
          <p className="text-muted fs-5 mb-0">No one has requested to adopt your pets yet. 🐾</p>
        </div>
      )}
    </div>
  );
};

export default RequestsForMyPetsPage;