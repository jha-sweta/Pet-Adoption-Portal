import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs, doc, updateDoc, getDoc } from 'firebase/firestore';
import { db, auth } from '../firebase/config';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const RequestsForMyPetsPage = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate(); // Initialize navigate hook

  // This function now fetches all necessary data at once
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

  // This function is now updated to handle the pet's status
  const handleStatusChange = async (requestId, petId, newStatus) => {
    try {
        const requestRef = doc(db, 'adoptionRequests', requestId);
        await updateDoc(requestRef, { status: newStatus });
        
        // **NEW LOGIC**: If request is approved, update the pet's status to 'Adopted'
        if (newStatus === 'Approved') {
            const petRef = doc(db, 'pets', petId);
            await updateDoc(petRef, { status: 'Adopted' });
            toast.success('Pet status updated to Adopted!');
        }

        toast.success(`Request ${newStatus.toLowerCase()}.`);
        fetchRequests(); // Refresh the list
    } catch (error) {
        toast.error('Failed to update status.');
    }
  };

  if (loading) return <div>Loading incoming requests...</div>;

  return (
    <div className="requests-container">
      <h2>Adoption Requests for My Pets</h2>
      {requests.length > 0 ? (
        requests.map(req => (
          <div key={req.id} className="request-card">
            <div className="request-card-pet-info">
              <img src={req.petDetails?.imageUrl} alt={req.petDetails?.name} />
              <div>
                <h3>Request for {req.petDetails?.name}</h3>
                <p>From: <strong>{req.requesterDetails?.name}</strong></p>
              </div>
            </div>
            <div className="request-card-status">
              <span className={`status-${req.status.toLowerCase()}`}>{req.status}</span>
            </div>
            
            {/* Actions Section with Chat Button */}
            <div className="request-card-actions" style={{ marginTop: '10px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {/* Chat Button - Always Visible */}
                <button 
                  onClick={() => navigate(`/chat/${req.id}`)} 
                  style={{ backgroundColor: '#17a2b8', border: 'none', padding: '8px 16px', borderRadius: '4px', color: 'white', cursor: 'pointer' }}
                >
                  💬 Chat
                </button>

                {req.status === 'Pending' && (
                  <>
                      {/* Pass petId to the handler */}
                      <button onClick={() => handleStatusChange(req.id, req.petId, 'Approved')} className="btn-approve">Approve</button>
                      <button onClick={() => handleStatusChange(req.id, req.petId, 'Rejected')} className="btn-reject">Reject</button>
                  </>
                )}
            </div>

            {req.status === 'Approved' && req.requesterDetails && (
              <div className="contact-details">
                <h4>Adopter's Contact Info:</h4>
                <p><strong>Name:</strong> {req.requesterDetails.name || 'Not Provided'}</p>
                <p><strong>Email:</strong> {req.requesterDetails.email || 'Not Provided'}</p>
                <p><strong>Phone:</strong> {req.requesterDetails.phone || 'Not Provided'}</p>
                <p><strong>Address:</strong> {req.requesterDetails.address || 'Not Provided'}</p>
              </div>
            )}
          </div>
        ))
      ) : (
        <p>No one has requested to adopt your pets yet.</p>
      )}
    </div>
  );
};

export default RequestsForMyPetsPage;