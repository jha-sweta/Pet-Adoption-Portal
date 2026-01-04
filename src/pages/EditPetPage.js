import 'bootstrap/dist/css/bootstrap.min.css';
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../firebase/config';
import toast from 'react-hot-toast';
import imageCompression from 'browser-image-compression';
import LoadingSpinner from '../components/LoadingSpinner';

const EditPetPage = () => {
  const { petId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    age: '',
    breed: '',
    category: 'Dog',
    gender: 'Male',
    description: '',
    vaccinated: 'No',
    status: 'Available'
  });

  const [existingImages, setExistingImages] = useState([]); 
  const [newFiles, setNewFiles] = useState([]); 
  const [newPreviews, setNewPreviews] = useState([]); 

  useEffect(() => {
    const fetchPet = async () => {
      try {
        const docRef = doc(db, 'pets', petId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = docSnap.data();

          if (data.addedBy !== auth.currentUser.uid) {
            toast.error("You are not authorized to edit this pet");
            navigate('/');
            return;
          }

          setFormData({
            name: data.name || '',
            age: data.age || '',
            breed: data.breed || '',
            category: data.category || 'Dog',
            gender: data.gender || 'Male',
            description: data.description || '',
            vaccinated: data.vaccinated || 'No',
            status: data.status || 'Available'
          });

          setExistingImages(Array.isArray(data.imageUrls) ? data.imageUrls : data.imageUrl ? [data.imageUrl] : []);
        } else {
          toast.error("Pet not found");
          navigate('/my-pets');
        }
      } catch (error) {
        console.error("Fetch Error:", error);
        toast.error("Error fetching pet details");
      } finally {
        setLoading(false);
      }
    };

    fetchPet();
  }, [petId, navigate]);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleImageChange = (e) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      setNewFiles(prev => [...prev, ...filesArray]);
      setNewPreviews(prev => [...prev, ...filesArray.map(file => URL.createObjectURL(file))]);
    }
  };

  const removeExistingImage = (index) => setExistingImages(existingImages.filter((_, i) => i !== index));
  const removeNewFile = (index) => {
    setNewFiles(newFiles.filter((_, i) => i !== index));
    setNewPreviews(newPreviews.filter((_, i) => i !== index));
  };

  const uploadImageToCloudinary = async (file) => {
    const options = { maxSizeMB: 0.5, maxWidthOrHeight: 800, useWebWorker: true };
    const compressedFile = await imageCompression(file, options);
    const data = new FormData();
    data.append("file", compressedFile);
    data.append("upload_preset", process.env.REACT_APP_CLOUDINARY_UPLOAD_PRESET); 
    data.append("cloud_name", process.env.REACT_APP_CLOUDINARY_CLOUD_NAME); 

    const res = await fetch(`https://api.cloudinary.com/v1_1/${process.env.REACT_APP_CLOUDINARY_CLOUD_NAME}/image/upload`, { method: "POST", body: data });
    const result = await res.json();
    if (!res.ok) throw new Error(result.error?.message || "Upload Failed");
    return result.secure_url;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!existingImages.length && !newFiles.length) {
      toast.error("Please keep at least one image");
      return;
    }
    setUploading(true);
    try {
      const newUploadedUrls = newFiles.length > 0 ? await Promise.all(newFiles.map(uploadImageToCloudinary)) : [];
      const finalImageUrls = [...existingImages, ...newUploadedUrls];
      const docRef = doc(db, 'pets', petId);

      const updateData = {
        ...formData,
        imageUrls: finalImageUrls,
        imageUrl: finalImageUrls[0] || '',
        updatedAt: serverTimestamp()
      };

      await updateDoc(docRef, updateData);
      toast.success("Pet details updated successfully!");
      navigate('/my-pets');
    } catch (error) {
      toast.error(`Failed to update: ${error.message}`);
    } finally {
      setUploading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="container py-5" style={{ backgroundColor: '#fcfcfc', minHeight: '100vh' }}>
      <div className="card shadow-sm border-0 mx-auto" style={{ maxWidth: '800px', borderRadius: '12px' }}>
        <div className="card-header bg-white border-0 pt-4 pb-0">
          <h2 className="fw-bold text-center mb-1" style={{ color: '#2d9d5d' }}>Edit Pet Details</h2>
          <p className="text-muted text-center small">Update the information for your pet listing</p>
        </div>

        <div className="card-body p-4 p-md-5 pt-2">
          <form onSubmit={handleSubmit}>
            {/* Gallery Section */}
            <div className="mb-4 p-4 rounded-3 border-0" style={{ backgroundColor: '#f8f8f8', border: '1px solid #eee' }}>
              <label className="form-label fw-bold mb-3 small text-uppercase">Pet Gallery</label>
              <div className="d-flex gap-3 flex-wrap mb-4">
                {existingImages.map((url, i) => (
                  <div key={i} className="position-relative">
                    <img src={url} alt="pet" style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: '10px' }} />
                    <button type="button" className="btn btn-danger btn-sm position-absolute top-0 end-0" onClick={() => removeExistingImage(i)}>&times;</button>
                  </div>
                ))}
                {newPreviews.map((src, i) => (
                  <div key={i} className="position-relative">
                    <img src={src} alt="preview" style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: '10px', border: '2px dashed #2d9d5d' }} />
                    <button type="button" className="btn btn-danger btn-sm position-absolute top-0 end-0" onClick={() => removeNewFile(i)}>&times;</button>
                  </div>
                ))}
              </div>
              <div className="input-group bg-white rounded shadow-sm overflow-hidden">
                <input type="file" className="form-control border-0" accept="image/*" multiple onChange={handleImageChange} />
                <label className="input-group-text border-0 px-4 bg-light text-dark small fw-bold" style={{ cursor: 'pointer' }}>Add More Photos</label>
              </div>
            </div>

            {/* Form Fields */}
            <div className="row g-4">
              {['name','breed','age','description'].map(field => (
                <div key={field} className={`col-md-${field==='description'?12:6}`}>
                  <label className="form-label fw-bold small">{field.charAt(0).toUpperCase()+field.slice(1)}</label>
                  {field==='description' ? (
                    <textarea className="form-control py-2 px-3" rows="4" name={field} value={formData[field]} onChange={handleChange} required style={{ backgroundColor: '#fffcfc' }}></textarea>
                  ) : (
                    <input type="text" className="form-control py-2 px-3" name={field} value={formData[field]} onChange={handleChange} required style={{ backgroundColor: '#fffcfc' }} />
                  )}
                </div>
              ))}
              {['category','gender','vaccinated','status'].map(field => (
                <div key={field} className="col-md-6">
                  <label className="form-label fw-bold small">{field.charAt(0).toUpperCase()+field.slice(1)}</label>
                  <select className="form-select py-2 px-3" name={field} value={formData[field]} onChange={handleChange} style={{ backgroundColor: '#fffcfc' }}>
                    {/* Options simplified for brevity */}
                    {field==='category' && ['Dog','Cat','Bird','Other'].map(opt=><option key={opt}>{opt}</option>)}
                    {field==='gender' && ['Male','Female'].map(opt=><option key={opt}>{opt}</option>)}
                    {field==='vaccinated' && ['Yes','No'].map(opt=><option key={opt}>{opt}</option>)}
                    {field==='status' && ['Available','Adopted'].map(opt=><option key={opt}>{opt}</option>)}
                  </select>
                </div>
              ))}
            </div>

            <div className="d-flex justify-content-end gap-3 mt-5">
              <button type="button" className="btn btn-light px-4 py-2 fw-semibold text-muted shadow-sm" onClick={() => navigate('/my-pets')}>Cancel</button>
              <button type="submit" className="btn px-4 py-2 fw-bold text-white shadow-sm" disabled={uploading} style={{ backgroundColor: '#2d9d5d' }}>{uploading ? 'Saving...' : 'Save Changes'}</button>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
};

export default EditPetPage;
