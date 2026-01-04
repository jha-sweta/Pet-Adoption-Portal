// import React, { useState, useEffect } from 'react';
// import { collection, query, where, getDocs, doc, getDoc, deleteDoc } from 'firebase/firestore';
// import { db, auth } from '../firebase/config';
// import toast from 'react-hot-toast';
// import { useNavigate } from 'react-router-dom'; // Import useNavigate

// const MyRequestsPage = () => {
//   const [requests, setRequests] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const navigate = useNavigate(); // Initialize navigate

//   const fetchRequests = async () => {
//     if (!auth.currentUser) return;
//     setLoading(true);

//     try {
//       const q = query(collection(db, 'adoptionRequests'), where('userId', '==', auth.currentUser.uid));
//       const querySnapshot = await getDocs(q);

//       const requestsData = await Promise.all(querySnapshot.docs.map(async (requestDoc) => {
//         const request = { id: requestDoc.id, ...requestDoc.data() };
        
//         const petDoc = await getDoc(doc(db, 'pets', request.petId));
//         if (petDoc.exists()) {
//           request.petDetails = petDoc.data();
//         }

//         if (request.status === 'Approved') {
//           const ownerDoc = await getDoc(doc(db, 'users', request.petOwnerId));
//           if (ownerDoc.exists()) {
//             request.ownerDetails = ownerDoc.data();
//           }
//         }
        
//         return request;
//       }));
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

//   const handleCancelRequest = async (requestId) => {
//     if (window.confirm("Are you sure you want to cancel this request?")) {
//       try {
//         await deleteDoc(doc(db, "adoptionRequests", requestId));
//         toast.success("Request cancelled successfully.");
//         fetchRequests(); // List ko refresh karein
//       } catch (error) {
//         toast.error("Failed to cancel request.");
//       }
//     }
//   };

//   if (loading) return <div>Loading your requests...</div>;

//   return (
//     <div className="requests-container">
//       <h2>My Adoption Requests</h2>
//       {requests.length > 0 ? (
//         requests.map(req => (
//           <div key={req.id} className="request-card">
//             <div className="request-card-pet-info">
//               <img src={req.petDetails?.imageUrl} alt={req.petDetails?.name} />
//               <div>
//                 <h3>{req.petDetails?.name}</h3>
//                 <p>Request Date: {new Date(req.date.seconds * 1000).toLocaleDateString()}</p>
//               </div>
//             </div>
//             <div className="request-card-status">
//               <span className={`status-${req.status.toLowerCase()}`}>{req.status}</span>
//             </div>
            
//             {/* Action Buttons Section */}
//             <div className="request-card-actions" style={{ marginTop: '10px' }}>
              
//               {/* Chat Button - Hamesha dikhega */}
//               <button 
//                 onClick={() => navigate(`/chat/${req.id}`)} 
//                 className="btn btn-primary" 
//                 style={{ marginRight: '10px', backgroundColor: '#17a2b8', border: 'none', padding: '8px 16px', borderRadius: '4px', color: 'white', cursor: 'pointer' }}
//               >
//                 💬 Chat
//               </button>

//               {/* Cancel Button - Sirf tab jab status Pending ho */}
//               {req.status === 'Pending' && (
//                 <button onClick={() => handleCancelRequest(req.id)} className="btn-cancel">Cancel Request</button>
//               )}
//             </div>
            
//             {req.status === 'Approved' && req.ownerDetails && (
//               <div className="contact-details">
//                 <h4>Owner's Contact Info:</h4>
//                 <p><strong>Name:</strong> {req.ownerDetails.name || 'Not Provided'}</p>
//                 <p><strong>Email:</strong> {req.ownerDetails.email || 'Not Provided'}</p>
//                 <p><strong>Phone:</strong> {req.ownerDetails.phone || 'Not Provided'}</p>
//                 <p><strong>Address:</strong> {req.ownerDetails.address || 'Not Provided'}</p>
//               </div>
//             )}
//           </div>
//         ))
//       ) : (
//         <p>You haven't made any adoption requests yet.</p>
//       )}
//     </div>
//   );
// };

// export default MyRequestsPage;
import 'bootstrap/dist/css/bootstrap.min.css';
import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs, doc, getDoc, deleteDoc } from 'firebase/firestore';
import { db, auth } from '../firebase/config';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { FiMessageCircle, FiXCircle, FiUser, FiMail, FiPhone, FiMapPin } from 'react-icons/fi';

const MyRequestsPage = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchRequests = async () => {
    if (!auth.currentUser) return;
    setLoading(true);

    try {
      const q = query(collection(db, 'adoptionRequests'), where('userId', '==', auth.currentUser.uid));
      const querySnapshot = await getDocs(q);

      const requestsData = await Promise.all(querySnapshot.docs.map(async (requestDoc) => {
        const request = { id: requestDoc.id, ...requestDoc.data() };
        
        const petDoc = await getDoc(doc(db, 'pets', request.petId));
        if (petDoc.exists()) {
          request.petDetails = petDoc.data();
        }

        if (request.status === 'Approved') {
          const ownerDoc = await getDoc(doc(db, 'users', request.petOwnerId));
          if (ownerDoc.exists()) {
            request.ownerDetails = ownerDoc.data();
          }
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

  const handleCancelRequest = async (requestId) => {
    if (window.confirm("Are you sure you want to cancel this request?")) {
      try {
        await deleteDoc(doc(db, "adoptionRequests", requestId));
        toast.success("Request cancelled successfully.");
        fetchRequests();
      } catch (error) {
        toast.error("Failed to cancel request.");
      }
    }
  };

  if (loading) return (
    <div className="d-flex justify-content-center align-items-center" style={{ height: '80vh' }}>
      <div className="spinner-border text-success" role="status"></div>
    </div>
  );

  return (
    <div className="container py-5" style={{ minHeight: '100vh', backgroundColor: '#fcfcfc' }}>
      <h2 className="fw-bold mb-4" style={{ color: '#4a3636' }}>My Adoption Requests</h2>
      
      {requests.length > 0 ? (
        <div className="d-flex flex-column gap-4">
          {requests.map(req => (
            <div key={req.id} className="card border-0 shadow-sm overflow-hidden" style={{ borderRadius: '15px' }}>
              <div className="row g-0">
                
                {/* Pet Image */}
                <div className="col-12 col-md-3">
                  <img 
                    src={req.petDetails?.imageUrl || 'https://via.placeholder.com/200'} 
                    className="img-fluid h-100 w-100" 
                    alt={req.petDetails?.name} 
                    style={{ objectFit: 'cover', minHeight: '180px' }}
                  />
                </div>

                {/* Info and Actions */}
                <div className="col-12 col-md-9 p-4 d-flex flex-column justify-content-between position-relative">
                  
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
                    <h3 className="fw-bold mb-1">{req.petDetails?.name || 'Pet Name'}</h3>
                    <p className="text-muted small mb-3">
                      Request Date: {req.date ? new Date(req.date.seconds * 1000).toLocaleDateString() : 'N/A'}
                    </p>

                    <div className="d-flex gap-2 mb-3">
                      <button 
                        onClick={() => navigate(`/chat/${req.id}`)} 
                        className="btn btn-light border d-flex align-items-center px-3"
                        style={{ borderRadius: '8px', fontSize: '0.9rem' }}
                      >
                        <FiMessageCircle className="me-2" /> Chat
                      </button>

                      {req.status === 'Pending' && (
                        <button 
                          onClick={() => handleCancelRequest(req.id)} 
                          className="btn btn-danger d-flex align-items-center px-3"
                          style={{ borderRadius: '8px', fontSize: '0.9rem' }}
                        >
                          <FiXCircle className="me-2" /> Cancel Request
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Owner Contact Section - Only for Approved */}
                  {req.status === 'Approved' && req.ownerDetails && (
                    <div className="mt-2 p-3 rounded-3 shadow-sm" style={{ backgroundColor: '#fdfdfd', border: '1px solid #eee' }}>
                      <h5 className="fw-bold small mb-3 text-uppercase" style={{ letterSpacing: '0.5px' }}>Owner's Contact Info</h5>
                      <div className="row g-2 text-muted" style={{ fontSize: '0.9rem' }}>
                        <div className="col-sm-6 d-flex align-items-center"><FiUser className="me-2 text-success" /> {req.ownerDetails.name || 'Not Provided'}</div>
                        <div className="col-sm-6 d-flex align-items-center"><FiMail className="me-2 text-success" /> {req.ownerDetails.email || 'Not Provided'}</div>
                        <div className="col-sm-6 d-flex align-items-center"><FiPhone className="me-2 text-success" /> {req.ownerDetails.phone || 'Not Provided'}</div>
                        <div className="col-sm-6 d-flex align-items-center"><FiMapPin className="me-2 text-success" /> {req.ownerDetails.address || 'Not Provided'}</div>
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
          <p className="text-muted fs-5">You haven't made any adoption requests yet. 🐾</p>
        </div>
      )}
    </div>
  );
};

export default MyRequestsPage;