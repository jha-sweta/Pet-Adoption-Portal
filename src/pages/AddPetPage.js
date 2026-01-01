import React, { useState } from 'react';
import { db, auth } from '../firebase/config';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import imageCompression from 'browser-image-compression';
import LoadingSpinner from '../components/LoadingSpinner';

const AddPetPage = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  
  // State variables
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [breed, setBreed] = useState('');
  const [category, setCategory] = useState('Dog');
  const [gender, setGender] = useState('Male');
  const [description, setDescription] = useState('');
  const [vaccinated, setVaccinated] = useState('No');
  
  // Multiple images state
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previews, setPreviews] = useState([]);

  // Handle File Selection (Accumulate Images)
  const handleImageChange = (e) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      
      // Nayi files ko purani files ke saath jod do (Append)
      setSelectedFiles(prevFiles => [...prevFiles, ...filesArray]);

      // Previews bhi create karke jod do
      const newPreviews = filesArray.map(file => URL.createObjectURL(file));
      setPreviews(prevPreviews => [...prevPreviews, ...newPreviews]);
    }
  };

  // Remove Image Logic
  const removeImage = (index) => {
    setSelectedFiles(prevFiles => prevFiles.filter((_, i) => i !== index));
    setPreviews(prevPreviews => prevPreviews.filter((_, i) => i !== index));
  };

  // Upload Logic (Cloudinary)
  const uploadImageToCloudinary = async (file) => {
    const options = { maxSizeMB: 0.5, maxWidthOrHeight: 800, useWebWorker: true };
    const compressedFile = await imageCompression(file, options);

    const data = new FormData();
    data.append("file", compressedFile);
    
    // NOTE: Yahan wahi naam likhein jo Cloudinary par banaya hai (e.g., 'pet_adoption')
    data.append("upload_preset", "pet-images"); 
    data.append("cloud_name", "dsar9cq9v"); 

    const res = await fetch("https://api.cloudinary.com/v1_1/dsar9cq9v/image/upload", {
      method: "POST",
      body: data
    });
    
    const result = await res.json();
    
    if (!res.ok || !result.secure_url) {
        throw new Error(result.error?.message || "Image upload failed");
    }

    return result.secure_url;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (selectedFiles.length === 0) {
      toast.error('Please select at least one image');
      return;
    }

    setLoading(true);
    try {
      // 1. Upload ALL images
      const uploadPromises = selectedFiles.map(file => uploadImageToCloudinary(file));
      const uploadedUrls = await Promise.all(uploadPromises);

      if (uploadedUrls.length === 0 || !uploadedUrls[0]) {
          throw new Error("No images uploaded successfully");
      }

      // 2. Save to Firestore
      await addDoc(collection(db, 'pets'), {
        name,
        age,
        breed,
        category,
        gender,
        description,
        vaccinated,
        imageUrl: uploadedUrls[0], // Main Image (First one)
        imageUrls: uploadedUrls,   // All Images List
        addedBy: auth.currentUser.uid,
        ownerName: auth.currentUser.displayName || auth.currentUser.email,
        status: 'Available',
        createdAt: serverTimestamp()
      });

      toast.success('Pet listed successfully!');
      navigate('/my-pets');
    } catch (error) {
      console.error("Error adding pet:", error);
      toast.error(`Failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="container mt-4 mb-5">
      <div className="card shadow-sm mx-auto" style={{ maxWidth: '700px' }}>
        <div className="card-header bg-success text-white">
          <h3 className="mb-0">Add a Pet for Adoption</h3>
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            
            {/* Image Selection Section */}
            <div className="mb-4 p-3 bg-light rounded border">
              <label className="form-label fw-bold">Pet Images</label>
              
              {/* Previews Grid with Remove Button */}
              {previews.length > 0 && (
                <div className="d-flex gap-2 mb-3 flex-wrap">
                  {previews.map((src, index) => (
                    <div key={index} className="position-relative">
                      <img 
                        src={src} 
                        alt="preview" 
                        style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '5px', border: '1px solid #ccc' }} 
                      />
                      <button
                        type="button"
                        className="btn btn-danger btn-sm position-absolute top-0 end-0 p-0 d-flex justify-content-center align-items-center"
                        style={{ width: '20px', height: '20px', borderRadius: '50%', transform: 'translate(30%, -30%)' }}
                        onClick={() => removeImage(index)}
                      >
                        &times;
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Input Field */}
              <div className="input-group">
                <input 
                  type="file" 
                  className="form-control" 
                  accept="image/*" 
                  multiple 
                  id="fileInput"
                  onChange={handleImageChange} 
                />
                <label className="input-group-text" htmlFor="fileInput">Browse</label>
              </div>
              <small className="text-muted d-block mt-1">
                You can add multiple images. Click browse again to add more.
              </small>
            </div>

            {/* Basic Info */}
            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label">Name</label>
                <input type="text" className="form-control" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label">Category</label>
                <select className="form-select" value={category} onChange={(e) => setCategory(e.target.value)}>
                  <option>Dog</option>
                  <option>Cat</option>
                  <option>Bird</option>
                  <option>Other</option>
                </select>
              </div>
            </div>

            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label">Breed</label>
                <input type="text" className="form-control" value={breed} onChange={(e) => setBreed(e.target.value)} required />
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label">Age</label>
                <input type="text" className="form-control" value={age} onChange={(e) => setAge(e.target.value)} required placeholder="e.g., 2 years" />
              </div>
            </div>

            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label">Gender</label>
                <select className="form-select" value={gender} onChange={(e) => setGender(e.target.value)}>
                  <option>Male</option>
                  <option>Female</option>
                </select>
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label">Vaccinated?</label>
                <select className="form-select" value={vaccinated} onChange={(e) => setVaccinated(e.target.value)}>
                  <option>Yes</option>
                  <option>No</option>
                </select>
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label">Description</label>
              <textarea 
                className="form-control" 
                rows="4" 
                value={description} 
                onChange={(e) => setDescription(e.target.value)} 
                required 
                placeholder="Tell us about the pet..."
              ></textarea>
            </div>

            <button type="submit" className="btn btn-success w-100 py-2">
              List Pet for Adoption
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddPetPage;
