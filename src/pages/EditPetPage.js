// import React, { useState, useEffect } from 'react';
// import { useParams, useNavigate } from 'react-router-dom';
// import { doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
// import { db, auth } from '../firebase/config';
// import toast from 'react-hot-toast';
// import imageCompression from 'browser-image-compression';
// import LoadingSpinner from '../components/LoadingSpinner';

// const EditPetPage = () => {
//   const { petId } = useParams();
//   const navigate = useNavigate();
//   const [loading, setLoading] = useState(true);
//   const [uploading, setUploading] = useState(false);

//   // Form State with Strict Defaults
//   const [formData, setFormData] = useState({
//     name: '',
//     age: '',
//     breed: '',
//     category: 'Dog',
//     gender: 'Male',
//     description: '',
//     vaccinated: 'No',
//     status: 'Available'
//   });

//   // Image State
//   const [existingImages, setExistingImages] = useState([]); 
//   const [newFiles, setNewFiles] = useState([]); 
//   const [newPreviews, setNewPreviews] = useState([]); 

//   // 1. Fetch Existing Data
//   useEffect(() => {
//     const fetchPet = async () => {
//       try {
//         const docRef = doc(db, 'pets', petId);
//         const docSnap = await getDoc(docRef);

//         if (docSnap.exists()) {
//           const data = docSnap.data();

//           if (data.addedBy !== auth.currentUser.uid) {
//             toast.error("You are not authorized to edit this pet");
//             navigate('/');
//             return;
//           }

//           // FIX: Ensure no undefined values come from DB
//           setFormData({
//             name: data.name || '',
//             age: data.age || '',
//             breed: data.breed || '',
//             category: data.category || 'Dog', // Default if missing
//             gender: data.gender || 'Male',
//             description: data.description || '',
//             vaccinated: data.vaccinated || 'No',
//             status: data.status || 'Available'
//           });

//           if (data.imageUrls && Array.isArray(data.imageUrls)) {
//             setExistingImages(data.imageUrls);
//           } else if (data.imageUrl) {
//             setExistingImages([data.imageUrl]);
//           }

//         } else {
//           toast.error("Pet not found");
//           navigate('/my-pets');
//         }
//       } catch (error) {
//         console.error("Fetch Error:", error);
//         toast.error("Error fetching pet details");
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchPet();
//   }, [petId, navigate]);

//   // 2. Handle Inputs
//   const handleChange = (e) => {
//     setFormData({ ...formData, [e.target.name]: e.target.value });
//   };

//   // 3. Handle New Image Selection
//   const handleImageChange = (e) => {
//     if (e.target.files) {
//       const filesArray = Array.from(e.target.files);
//       setNewFiles(prev => [...prev, ...filesArray]);
//       const previewsArray = filesArray.map(file => URL.createObjectURL(file));
//       setNewPreviews(prev => [...prev, ...previewsArray]);
//     }
//   };

//   // 4. Handle Removing Images
//   const removeExistingImage = (indexToRemove) => {
//     setExistingImages(existingImages.filter((_, index) => index !== indexToRemove));
//   };

//   const removeNewFile = (indexToRemove) => {
//     setNewFiles(newFiles.filter((_, index) => index !== indexToRemove));
//     setNewPreviews(newPreviews.filter((_, index) => index !== indexToRemove));
//   };

//   // 5. Upload to Cloudinary
//   const uploadImageToCloudinary = async (file) => {
//     const options = { maxSizeMB: 0.5, maxWidthOrHeight: 800, useWebWorker: true };
//     const compressedFile = await imageCompression(file, options);

//     const data = new FormData();
//     data.append("file", compressedFile);
    
//     // FIX: Using correct Cloud Name and Preset
//     data.append("upload_preset", "pet-images"); 
//     data.append("cloud_name", "dsar9cq9v"); 

//     const res = await fetch("https://api.cloudinary.com/v1_1/dsar9cq9v/image/upload", {
//       method: "POST",
//       body: data
//     });
//     const result = await res.json();
    
//     if (!res.ok) throw new Error(result.error?.message || "Upload Failed");
    
//     return result.secure_url;
//   };

//   // 6. Submit Update
//   const handleSubmit = async (e) => {
//     e.preventDefault();
    
//     if (existingImages.length === 0 && newFiles.length === 0) {
//         toast.error("Please keep at least one image");
//         return;
//     }

//     setUploading(true);
//     try {
//         let newUploadedUrls = [];
//         if (newFiles.length > 0) {
//             const uploadPromises = newFiles.map(file => uploadImageToCloudinary(file));
//             newUploadedUrls = await Promise.all(uploadPromises);
//         }

//         const finalImageUrls = [...existingImages, ...newUploadedUrls];
//         const mainImageUrl = finalImageUrls.length > 0 ? finalImageUrls[0] : '';

//         const docRef = doc(db, 'pets', petId);
        
//         // FIX: Explicitly checking for undefined values before sending
//         // '||' operator is used as a fallback if the value is undefined or empty string
//         const updateData = {
//             name: formData.name || 'Unknown',
//             age: formData.age || 'Unknown',
//             breed: formData.breed || 'Unknown',
//             category: formData.category || 'Dog',
//             gender: formData.gender || 'Male',
//             description: formData.description || '',
//             vaccinated: formData.vaccinated || 'No',
//             status: formData.status || 'Available',
//             imageUrls: finalImageUrls,
//             imageUrl: mainImageUrl,
//             updatedAt: serverTimestamp()
//         };

//         // SAFETY CHECK: Loop through object to find any remaining undefined values
//         Object.keys(updateData).forEach(key => {
//             if (updateData[key] === undefined) {
//                 console.warn(`Warning: Field ${key} was undefined, setting to null`);
//                 updateData[key] = null; // Firebase allows null, but not undefined
//             }
//         });

//         await updateDoc(docRef, updateData);

//         toast.success("Pet details updated successfully!");
//         navigate('/my-pets');

//     } catch (error) {
//         console.error("Update Error:", error);
//         toast.error(`Failed to update: ${error.message}`);
//     } finally {
//         setUploading(false);
//     }
//   };

//   if (loading) return <LoadingSpinner />;

//   return (
//     <div className="container py-5">
//       <div className="card shadow-lg border-0 rounded-3 mx-auto" style={{ maxWidth: '800px' }}>
        
//         <div className="card-header bg-white border-bottom p-4">
//           <h2 className="text-primary fw-bold mb-0 text-center">Edit Pet Details</h2>
//           <p className="text-muted text-center mb-0">Update the information for your pet listing</p>
//         </div>

//         <div className="card-body p-4">
//           <form onSubmit={handleSubmit}>
            
//             {/* Images Section */}
//             <div className="bg-light p-3 rounded-3 mb-4 border">
//                 <label className="form-label fw-bold mb-3 d-block">Pet Gallery</label>
                
//                 <div className="d-flex gap-3 flex-wrap mb-3">
//                     {/* Existing Images */}
//                     {existingImages.map((url, index) => (
//                         <div key={`exist-${index}`} className="position-relative shadow-sm rounded">
//                             <img src={url} alt="pet" style={{ width: '90px', height: '90px', objectFit: 'cover', borderRadius: '8px' }} />
//                             <button 
//                                 type="button"
//                                 className="btn btn-danger btn-sm position-absolute top-0 end-0 rounded-circle p-0 d-flex align-items-center justify-content-center"
//                                 style={{ width: '22px', height: '22px', transform: 'translate(30%, -30%)', border: '2px solid white' }}
//                                 onClick={() => removeExistingImage(index)}
//                             >
//                                 &times;
//                             </button>
//                         </div>
//                     ))}
                    
//                     {/* New Previews */}
//                     {newPreviews.map((src, index) => (
//                         <div key={`new-${index}`} className="position-relative shadow-sm rounded">
//                             <img src={src} alt="preview" style={{ width: '90px', height: '90px', objectFit: 'cover', borderRadius: '8px', border: '2px solid #28a745' }} />
//                             <button 
//                                 type="button"
//                                 className="btn btn-danger btn-sm position-absolute top-0 end-0 rounded-circle p-0 d-flex align-items-center justify-content-center"
//                                 style={{ width: '22px', height: '22px', transform: 'translate(30%, -30%)', border: '2px solid white' }}
//                                 onClick={() => removeNewFile(index)}
//                             >
//                                 &times;
//                             </button>
//                         </div>
//                     ))}
//                 </div>

//                 <div className="input-group">
//                     <input 
//                         type="file" 
//                         className="form-control" 
//                         accept="image/*" 
//                         multiple 
//                         id="fileInput"
//                         onChange={handleImageChange}
//                     />
//                     <label className="input-group-text" htmlFor="fileInput">Add More Photos</label>
//                 </div>
//             </div>

//             {/* Form Fields */}
//             <div className="row g-3">
//               <div className="col-md-6">
//                 <label className="form-label fw-semibold">Pet Name</label>
//                 <input type="text" className="form-control" name="name" value={formData.name} onChange={handleChange} required />
//               </div>
              
//               <div className="col-md-6">
//                 <label className="form-label fw-semibold">Category</label>
//                 <select className="form-select" name="category" value={formData.category} onChange={handleChange}>
//                   <option>Dog</option>
//                   <option>Cat</option>
//                   <option>Bird</option>
//                   <option>Other</option>
//                 </select>
//               </div>

//               <div className="col-md-6">
//                 <label className="form-label fw-semibold">Breed</label>
//                 <input type="text" className="form-control" name="breed" value={formData.breed} onChange={handleChange} required />
//               </div>
              
//               <div className="col-md-6">
//                 <label className="form-label fw-semibold">Age</label>
//                 <input type="text" className="form-control" name="age" value={formData.age} onChange={handleChange} required />
//               </div>

//               <div className="col-md-6">
//                 <label className="form-label fw-semibold">Gender</label>
//                 <select className="form-select" name="gender" value={formData.gender} onChange={handleChange}>
//                     <option>Male</option>
//                     <option>Female</option>
//                 </select>
//               </div>
              
//               <div className="col-md-6">
//                 <label className="form-label fw-semibold">Vaccinated?</label>
//                 <select className="form-select" name="vaccinated" value={formData.vaccinated} onChange={handleChange}>
//                     <option>Yes</option>
//                     <option>No</option>
//                 </select>
//               </div>

//               <div className="col-12">
//                 <label className="form-label fw-semibold">Adoption Status</label>
//                 <select 
//                     className={`form-select ${formData.status === 'Available' ? 'border-success text-success fw-bold' : 'border-secondary text-muted'}`}
//                     name="status" 
//                     value={formData.status} 
//                     onChange={handleChange}
//                 >
//                     <option value="Available">🟢 Available</option>
//                     <option value="Adopted">🔴 Adopted</option>
//                 </select>
//               </div>

//               <div className="col-12">
//                 <label className="form-label fw-semibold">Description</label>
//                 <textarea 
//                     className="form-control" 
//                     rows="4" 
//                     name="description" 
//                     value={formData.description} 
//                     onChange={handleChange} 
//                     required
//                     placeholder="Tell us about the pet's personality..."
//                 ></textarea>
//               </div>
//             </div>

//             <hr className="my-4" />

//             <div className="d-flex justify-content-end gap-3">
//                 <button 
//                     type="button" 
//                     className="btn btn-light border px-4" 
//                     onClick={() => navigate('/my-pets')}
//                 >
//                     Cancel
//                 </button>
//                 <button 
//                     type="submit" 
//                     className="btn btn-primary px-4 fw-bold" 
//                     disabled={uploading}
//                 >
//                     {uploading ? (
//                         <>
//                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
//                            Saving...
//                         </>
//                     ) : 'Save Changes'}
//                 </button>
//             </div>

//           </form>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default EditPetPage;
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

          if (data.imageUrls && Array.isArray(data.imageUrls)) {
            setExistingImages(data.imageUrls);
          } else if (data.imageUrl) {
            setExistingImages([data.imageUrl]);
          }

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

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      setNewFiles(prev => [...prev, ...filesArray]);
      const previewsArray = filesArray.map(file => URL.createObjectURL(file));
      setNewPreviews(prev => [...prev, ...previewsArray]);
    }
  };

  const removeExistingImage = (indexToRemove) => {
    setExistingImages(existingImages.filter((_, index) => index !== indexToRemove));
  };

  const removeNewFile = (indexToRemove) => {
    setNewFiles(newFiles.filter((_, index) => index !== indexToRemove));
    setNewPreviews(newPreviews.filter((_, index) => index !== indexToRemove));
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
    if (!res.ok) throw new Error(result.error?.message || "Upload Failed");
    return result.secure_url;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (existingImages.length === 0 && newFiles.length === 0) {
        toast.error("Please keep at least one image");
        return;
    }
    setUploading(true);
    try {
        let newUploadedUrls = [];
        if (newFiles.length > 0) {
            const uploadPromises = newFiles.map(file => uploadImageToCloudinary(file));
            newUploadedUrls = await Promise.all(uploadPromises);
        }
        const finalImageUrls = [...existingImages, ...newUploadedUrls];
        const mainImageUrl = finalImageUrls.length > 0 ? finalImageUrls[0] : '';
        const docRef = doc(db, 'pets', petId);
        
        const updateData = {
            name: formData.name || 'Unknown',
            age: formData.age || 'Unknown',
            breed: formData.breed || 'Unknown',
            category: formData.category || 'Dog',
            gender: formData.gender || 'Male',
            description: formData.description || '',
            vaccinated: formData.vaccinated || 'No',
            status: formData.status || 'Available',
            imageUrls: finalImageUrls,
            imageUrl: mainImageUrl,
            updatedAt: serverTimestamp()
        };

        Object.keys(updateData).forEach(key => {
            if (updateData[key] === undefined) {
                updateData[key] = null;
            }
        });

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
        
        {/* Header - White background with green text as per reference */}
        <div className="card-header bg-white border-0 pt-4 pb-0">
          <h2 className="fw-bold text-center mb-1" style={{ color: '#2d9d5d' }}>Edit Pet Details</h2>
          <p className="text-muted text-center small">Update the information for your pet listing</p>
        </div>

        <div className="card-body p-4 p-md-5 pt-2">
          <form onSubmit={handleSubmit}>
            
            {/* Gallery Section - Grey Box */}
            <div className="mb-4 p-4 rounded-3 border-0" style={{ backgroundColor: '#f8f8f8', border: '1px solid #eee' }}>
              <label className="form-label fw-bold mb-3 small text-uppercase" style={{ letterSpacing: '0.5px' }}>Pet Gallery</label>
              
              <div className="d-flex gap-3 flex-wrap mb-4">
                  {/* Existing Images */}
                  {existingImages.map((url, index) => (
                    <div key={`exist-${index}`} className="position-relative">
                      <img src={url} alt="pet" style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: '10px' }} />
                      <button 
                        type="button"
                        className="btn btn-danger btn-sm position-absolute top-0 end-0 p-0 d-flex align-items-center justify-content-center shadow-sm"
                        style={{ width: '24px', height: '24px', borderRadius: '50%', transform: 'translate(30%, -30%)', border: '2px solid white' }}
                        onClick={() => removeExistingImage(index)}
                      >
                        &times;
                      </button>
                    </div>
                  ))}
                  
                  {/* New Previews */}
                  {newPreviews.map((src, index) => (
                    <div key={`new-${index}`} className="position-relative">
                      <img src={src} alt="preview" style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: '10px', border: '2px dashed #2d9d5d' }} />
                      <button 
                        type="button"
                        className="btn btn-danger btn-sm position-absolute top-0 end-0 p-0 d-flex align-items-center justify-content-center shadow-sm"
                        style={{ width: '24px', height: '24px', borderRadius: '50%', transform: 'translate(30%, -30%)', border: '2px solid white' }}
                        onClick={() => removeNewFile(index)}
                      >
                        &times;
                      </button>
                    </div>
                  ))}
              </div>

              <div className="input-group bg-white rounded shadow-sm overflow-hidden">
                <input 
                  type="file" 
                  className="form-control border-0" 
                  accept="image/*" 
                  multiple 
                  id="fileInput"
                  onChange={handleImageChange}
                />
                <label className="input-group-text border-0 px-4 bg-light text-dark small fw-bold" htmlFor="fileInput" style={{ cursor: 'pointer' }}>
                  Add More Photos
                </label>
              </div>
            </div>

            {/* Form Fields */}
            <div className="row g-4">
              <div className="col-md-6">
                <label className="form-label fw-bold small">Pet Name</label>
                <input type="text" className="form-control py-2 px-3" name="name" value={formData.name} onChange={handleChange} required style={{ backgroundColor: '#fffcfc' }} />
              </div>
              
              <div className="col-md-6">
                <label className="form-label fw-bold small">Category</label>
                <select className="form-select py-2 px-3" name="category" value={formData.category} onChange={handleChange} style={{ backgroundColor: '#fffcfc' }}>
                  <option>Dog</option>
                  <option>Cat</option>
                  <option>Bird</option>
                  <option>Other</option>
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label fw-bold small">Breed</label>
                <input type="text" className="form-control py-2 px-3" name="breed" value={formData.breed} onChange={handleChange} required style={{ backgroundColor: '#fffcfc' }} />
              </div>
              
              <div className="col-md-6">
                <label className="form-label fw-bold small">Age</label>
                <input type="text" className="form-control py-2 px-3" name="age" value={formData.age} onChange={handleChange} required style={{ backgroundColor: '#fffcfc' }} />
              </div>

              <div className="col-md-6">
                <label className="form-label fw-bold small">Gender</label>
                <select className="form-select py-2 px-3" name="gender" value={formData.gender} onChange={handleChange} style={{ backgroundColor: '#fffcfc' }}>
                    <option>Male</option>
                    <option>Female</option>
                </select>
              </div>
              
              <div className="col-md-6">
                <label className="form-label fw-bold small">Vaccinated?</label>
                <select className="form-select py-2 px-3" name="vaccinated" value={formData.vaccinated} onChange={handleChange} style={{ backgroundColor: '#fffcfc' }}>
                    <option>Yes</option>
                    <option>No</option>
                </select>
              </div>

              <div className="col-12">
                <label className="form-label fw-bold small">Adoption Status</label>
                <select 
                    className={`form-select py-2 px-3 ${formData.status === 'Available' ? 'text-success fw-bold' : 'text-danger fw-bold'}`}
                    name="status" 
                    value={formData.status} 
                    onChange={handleChange}
                    style={{ backgroundColor: '#f0fdf4', border: '1px solid #dcfce7' }}
                >
                    <option value="Available">🟢 Available</option>
                    <option value="Adopted">🔴 Adopted</option>
                </select>
              </div>

              <div className="col-12">
                <label className="form-label fw-bold small">Description</label>
                <textarea 
                    className="form-control py-2 px-3" 
                    rows="4" 
                    name="description" 
                    value={formData.description} 
                    onChange={handleChange} 
                    required
                    placeholder="Tell us about the pet's personality..."
                    style={{ backgroundColor: '#fffcfc' }}
                ></textarea>
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="d-flex justify-content-end gap-3 mt-5">
                <button 
                    type="button" 
                    className="btn btn-light px-4 py-2 fw-semibold text-muted shadow-sm" 
                    onClick={() => navigate('/my-pets')}
                    style={{ borderRadius: '10px', border: '1px solid #eee' }}
                >
                    Cancel
                </button>
                <button 
                    type="submit" 
                    className="btn px-4 py-2 fw-bold text-white shadow-sm" 
                    disabled={uploading}
                    style={{ backgroundColor: '#2d9d5d', borderRadius: '10px', border: 'none' }}
                >
                    {uploading ? 'Saving...' : 'Save Changes'}
                </button>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
};

export default EditPetPage;