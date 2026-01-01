import React, { useState, useEffect } from 'react';
import { db, auth } from '../firebase/config';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner'; // Spinner import kiya

const ProfilePage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: ''
  });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const user = auth.currentUser;

  // 1. User ka purana data fetch karo
  useEffect(() => {
    const fetchUserData = async () => {
      if (!user) return;
      try {
        const docRef = doc(db, 'users', user.uid);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          setFormData(docSnap.data());
        }
      } catch (error) {
        toast.error("Failed to load profile data");
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [user]);

  // 2. Input change handle karo
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // 3. Update button dabane par data save karo
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const docRef = doc(db, 'users', user.uid);
      await updateDoc(docRef, {
        name: formData.name,
        phone: formData.phone,
        address: formData.address
        // Email update nahi kar rahe kyunki wo auth se juda hota hai
      });
      toast.success("Profile updated successfully!");
    } catch (error) {
      toast.error("Failed to update profile");
      console.error(error);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="container mt-5">
      <div className="card shadow mx-auto" style={{ maxWidth: '600px' }}>
        <div className="card-header bg-primary text-white">
          <h3 className="mb-0">Edit Profile</h3>
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            {/* Email (Read Only) */}
            <div className="mb-3">
              <label className="form-label">Email</label>
              <input 
                type="email" 
                className="form-control" 
                value={formData.email} 
                disabled // User email change nahi kar sakta
                style={{ backgroundColor: '#e9ecef' }}
              />
              <small className="text-muted">Email cannot be changed.</small>
            </div>

            {/* Name */}
            <div className="mb-3">
              <label className="form-label">Full Name</label>
              <input 
                type="text" 
                className="form-control" 
                name="name"
                value={formData.name} 
                onChange={handleChange}
                required
              />
            </div>

            {/* Phone */}
            <div className="mb-3">
              <label className="form-label">Phone Number</label>
              <input 
                type="tel" 
                className="form-control" 
                name="phone"
                value={formData.phone} 
                onChange={handleChange}
                required
                placeholder="Enter your contact number"
              />
            </div>

            {/* Address */}
            <div className="mb-3">
              <label className="form-label">Address</label>
              <textarea 
                className="form-control" 
                name="address"
                value={formData.address} 
                onChange={handleChange}
                required
                rows="3"
                placeholder="Enter your full address"
              ></textarea>
            </div>

            <div className="d-flex justify-content-between">
              <button style={{ marginRight: "20px" }} type="button" className="btn btn-secondary" onClick={() => navigate('/')}>
                Cancel
              </button>
              
              <button style={{ marginLeft: "20px" }} type="submit" className="btn btn-success">
                Update Profile
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;