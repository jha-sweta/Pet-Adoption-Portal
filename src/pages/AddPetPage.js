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
    if (!e.target.files) return;

    const filesArray = Array.from(e.target.files);
    setSelectedFiles(prev => [...prev, ...filesArray]);
    setPreviews(prev => [
      ...prev,
      ...filesArray.map(file => URL.createObjectURL(file))
    ]);
  };

  const removeImage = (index) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
    setPreviews(prev => prev.filter((_, i) => i !== index));
  };

  // ✅ SECURE Cloudinary upload
  const uploadImageToCloudinary = async (file) => {
    const options = { maxSizeMB: 0.5, maxWidthOrHeight: 800, useWebWorker: true };
    const compressedFile = await imageCompression(file, options);

    const data = new FormData();
    data.append("file", compressedFile);
    data.append("upload_preset", process.env.REACT_APP_CLOUDINARY_UPLOAD_PRESET);

    const cloudName = process.env.REACT_APP_CLOUDINARY_CLOUD_NAME;

    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      {
        method: "POST",
        body: data,
      }
    );

    const result = await res.json();
    if (!res.ok || !result.secure_url) {
      throw new Error("Image upload failed");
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
      const uploadedUrls = await Promise.all(
        selectedFiles.map(file => uploadImageToCloudinary(file))
      );

      await addDoc(collection(db, 'pets'), {
        name,
        age,
        breed,
        category,
        gender,
        description,
        vaccinated,
        imageUrl: uploadedUrls[0],
        imageUrls: uploadedUrls,
        addedBy: auth.currentUser.uid,
        ownerName: auth.currentUser.displayName || auth.currentUser.email,
        status: 'Available',
        createdAt: serverTimestamp(),
      });

      toast.success('Pet listed successfully!');
      navigate('/my-pets');
    } catch (error) {
      toast.error(error.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="container-fluid py-5" style={{ backgroundColor: '#f8f9fa', minHeight: '100vh' }}>
      {/* UI code unchanged */}
    </div>
  );
};

export default AddPetPage;
