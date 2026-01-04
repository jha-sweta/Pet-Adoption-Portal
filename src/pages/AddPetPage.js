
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
  
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [breed, setBreed] = useState('');
  const [category, setCategory] = useState('Dog');
  const [gender, setGender] = useState('Male');
  const [description, setDescription] = useState('');
  const [vaccinated, setVaccinated] = useState('No');
  
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previews, setPreviews] = useState([]);

  const handleImageChange = (e) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      setSelectedFiles(prevFiles => [...prevFiles, ...filesArray]);
      const newPreviews = filesArray.map(file => URL.createObjectURL(file));
      setPreviews(prevPreviews => [...prevPreviews, ...newPreviews]);
    }
  };

  const removeImage = (index) => {
    setSelectedFiles(prevFiles => prevFiles.filter((_, i) => i !== index));
    setPreviews(prevPreviews => prevPreviews.filter((_, i) => i !== index));
  };

  const uploadImageToCloudinary = async (file) => {
    const options = { maxSizeMB: 0.5, maxWidthOrHeight: 800, useWebWorker: true };
    const compressedFile = await imageCompression(file, options);
    const data = new FormData();
    data.append("file", compressedFile);
    data.append("upload_preset", "pet-images"); 
    data.append("cloud_name", "dsar9cq9v"); 

    const res = await fetch("https://api.cloudinary.com/v1_1/dsar9cq9v/image/upload", {
      method: "POST",
      body: data
    });
    const result = await res.json();
    if (!res.ok || !result.secure_url) throw new Error(result.error?.message || "Image upload failed");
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
      const uploadPromises = selectedFiles.map(file => uploadImageToCloudinary(file));
      const uploadedUrls = await Promise.all(uploadPromises);
      if (uploadedUrls.length === 0 || !uploadedUrls[0]) throw new Error("No images uploaded successfully");

      await addDoc(collection(db, 'pets'), {
        name, age, breed, category, gender, description, vaccinated,
        imageUrl: uploadedUrls[0],
        imageUrls: uploadedUrls,
        addedBy: auth.currentUser.uid,
        ownerName: auth.currentUser.displayName || auth.currentUser.email,
        status: 'Available',
        createdAt: serverTimestamp()
      });

      toast.success('Pet listed successfully!');
      navigate('/my-pets');
    } catch (error) {
      toast.error(`Failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="container-fluid py-5" style={{ backgroundColor: '#f8f9fa', minHeight: '100vh' }}>
      <div className="card shadow-sm mx-auto border-0" style={{ maxWidth: '850px', borderRadius: '12px' }}>
        
        {/* Green Header */}
        <div className="card-header border-0 py-3" style={{ backgroundColor: '#2d9d5d', borderTopLeftRadius: '12px', borderTopRightRadius: '12px' }}>
          <h4 className="mb-0 text-white fw-bold px-2">Add a Pet for Adoption</h4>
        </div>

        <div className="card-body p-4 p-md-5">
          <form onSubmit={handleSubmit}>
            
            {/* Image Selection Section - Grey Box */}
            <div className="mb-4 p-4 rounded-3" style={{ backgroundColor: '#f2f2f2', border: '1px solid #e0e0e0' }}>
              <label className="form-label fw-bold mb-3" style={{ color: '#333' }}>Pet Images</label>
              
              {previews.length > 0 && (
                <div className="d-flex gap-3 mb-3 flex-wrap">
                  {previews.map((src, index) => (
                    <div key={index} className="position-relative">
                      <img 
                        src={src} 
                        alt="preview" 
                        className="shadow-sm"
                        style={{ width: '90px', height: '90px', objectFit: 'cover', borderRadius: '8px', border: '2px solid white' }} 
                      />
                      <button
                        type="button"
                        className="btn btn-danger btn-sm position-absolute top-0 end-0 p-0 d-flex justify-content-center align-items-center"
                        style={{ width: '22px', height: '22px', borderRadius: '50%', transform: 'translate(35%, -35%)', fontSize: '14px', border: '2px solid white' }}
                        onClick={() => removeImage(index)}
                      >
                        &times;
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="input-group">
                <input 
                  type="file" 
                  className="form-control border-0" 
                  accept="image/*" 
                  multiple 
                  id="fileInput"
                  onChange={handleImageChange}
                  style={{ backgroundColor: 'white' }}
                />
                <label className="input-group-text px-4 py-2" htmlFor="fileInput" style={{ cursor: 'pointer', backgroundColor: '#eeeeee' }}>Browse</label>
              </div>
              <small className="text-muted d-block mt-2" style={{ fontSize: '13px' }}>
                You can add multiple images. Click browse again to add more.
              </small>
            </div>

            {/* Form Fields */}
            <div className="row g-4 mb-4">
              <div className="col-md-6">
                <label className="form-label fw-semibold text-secondary">Name</label>
                <input type="text" className="form-control py-2 px-3" value={name} onChange={(e) => setName(e.target.value)} required style={{ backgroundColor: '#fffcfc' }} />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold text-secondary">Category</label>
                <select className="form-select py-2 px-3" value={category} onChange={(e) => setCategory(e.target.value)} style={{ backgroundColor: '#fffcfc' }}>
                  <option>Dog</option>
                  <option>Cat</option>
                  <option>Bird</option>
                  <option>Other</option>
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label fw-semibold text-secondary">Breed</label>
                <input type="text" className="form-control py-2 px-3" value={breed} onChange={(e) => setBreed(e.target.value)} required style={{ backgroundColor: '#fffcfc' }} />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold text-secondary">Age</label>
                <input type="text" className="form-control py-2 px-3" value={age} onChange={(e) => setAge(e.target.value)} required placeholder="e.g., 2 years" style={{ backgroundColor: '#fffcfc' }} />
              </div>

              <div className="col-md-6">
                <label className="form-label fw-semibold text-secondary">Gender</label>
                <select className="form-select py-2 px-3" value={gender} onChange={(e) => setGender(e.target.value)} style={{ backgroundColor: '#fffcfc' }}>
                  <option>Male</option>
                  <option>Female</option>
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold text-secondary">Vaccinated?</label>
                <select className="form-select py-2 px-3" value={vaccinated} onChange={(e) => setVaccinated(e.target.value)} style={{ backgroundColor: '#fffcfc' }}>
                  <option>Yes</option>
                  <option>No</option>
                </select>
              </div>

              <div className="col-12">
                <label className="form-label fw-semibold text-secondary">Description</label>
                <textarea 
                  className="form-control py-2 px-3" 
                  rows="4" 
                  value={description} 
                  onChange={(e) => setDescription(e.target.value)} 
                  required 
                  placeholder="Tell us about the pet..."
                  style={{ backgroundColor: '#fffcfc' }}
                ></textarea>
              </div>
            </div>

            {/* List Button */}
            <button type="submit" className="btn text-white fw-bold py-3 w-100" style={{ backgroundColor: '#2d9d5d', fontSize: '18px', borderRadius: '8px' }}>
              List Pet for Adoption
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddPetPage;