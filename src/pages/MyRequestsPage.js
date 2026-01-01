import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs, doc, getDoc, deleteDoc } from 'firebase/firestore';
import { db, auth } from '../firebase/config';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom'; // Import useNavigate

const MyRequestsPage = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate(); // Initialize navigate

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
        fetchRequests(); // List ko refresh karein
      } catch (error) {
        toast.error("Failed to cancel request.");
      }
    }
  };

  if (loading) return <div>Loading your requests...</div>;

  return (
    <div className="requests-container">
      <h2>My Adoption Requests</h2>
      {requests.length > 0 ? (
        requests.map(req => (
          <div key={req.id} className="request-card">
            <div className="request-card-pet-info">
              <img src={req.petDetails?.imageUrl} alt={req.petDetails?.name} />
              <div>
                <h3>{req.petDetails?.name}</h3>
                <p>Request Date: {new Date(req.date.seconds * 1000).toLocaleDateString()}</p>
              </div>
            </div>
            <div className="request-card-status">
              <span className={`status-${req.status.toLowerCase()}`}>{req.status}</span>
            </div>
            
            {/* Action Buttons Section */}
            <div className="request-card-actions" style={{ marginTop: '10px' }}>
              
              {/* Chat Button - Hamesha dikhega */}
              <button 
                onClick={() => navigate(`/chat/${req.id}`)} 
                className="btn btn-primary" 
                style={{ marginRight: '10px', backgroundColor: '#17a2b8', border: 'none', padding: '8px 16px', borderRadius: '4px', color: 'white', cursor: 'pointer' }}
              >
                💬 Chat
              </button>

              {/* Cancel Button - Sirf tab jab status Pending ho */}
              {req.status === 'Pending' && (
                <button onClick={() => handleCancelRequest(req.id)} className="btn-cancel">Cancel Request</button>
              )}
            </div>
            
            {req.status === 'Approved' && req.ownerDetails && (
              <div className="contact-details">
                <h4>Owner's Contact Info:</h4>
                <p><strong>Name:</strong> {req.ownerDetails.name || 'Not Provided'}</p>
                <p><strong>Email:</strong> {req.ownerDetails.email || 'Not Provided'}</p>
                <p><strong>Phone:</strong> {req.ownerDetails.phone || 'Not Provided'}</p>
                <p><strong>Address:</strong> {req.ownerDetails.address || 'Not Provided'}</p>
              </div>
            )}
          </div>
        ))
      ) : (
        <p>You haven't made any adoption requests yet.</p>
      )}
    </div>
  );
};

export default MyRequestsPage;