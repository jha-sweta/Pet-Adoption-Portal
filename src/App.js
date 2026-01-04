import 'bootstrap/dist/css/bootstrap.min.css';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { onAuthStateChanged } from 'firebase/auth';
import { useEffect, useState } from 'react';
import { auth } from './firebase/config';
import ProfilePage from './pages/ProfilePage';

// Components & Pages
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AddPetPage from './pages/AddPetPage';
import PetDetailsPage from './pages/PetDetailsPage';
import MyPetsPage from './pages/MyPetsPage';
import MyRequestsPage from './pages/MyRequestsPage';
import RequestsForMyPetsPage from './pages/RequestsForMyPetsPage';
import WishlistPage from './pages/WishlistPage';
import EditPetPage from './pages/EditPetPage';
import NotificationListener from './components/NotificationListener';
import ChatPage from './pages/ChatPage';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <Router>
      <Navbar user={user} />

      {/* Ye line add karein */}
      {user && <NotificationListener user={user} />}

      <Toaster position="top-center" reverseOrder={false} />
       
      <div style={{ padding: '20px' }}>
        <Routes>
          <Route path="/" element={<HomePage user={user} />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/pet/:id" element={<PetDetailsPage user={user} />} />
          
          {/* Protected Routes */}
          {user && (
            <>
              <Route path="/add-pet" element={<AddPetPage />} />
              <Route path="/my-pets" element={<MyPetsPage />} />
              <Route path="/edit-pet/:petId" element={<EditPetPage />} />
              <Route path="/my-requests" element={<MyRequestsPage />} />
              <Route path="/requests-for-my-pets" element={<RequestsForMyPetsPage />} />
              <Route path="/wishlist" element={<WishlistPage />} />
              {/* Chat Route Added Here */}
              <Route path="/chat/:requestId" element={<ChatPage />} />
              <Route path="/add-pet" element={<AddPetPage />} />
              <Route path="/profile" element={<ProfilePage />} />
            </>
          )}
        </Routes>
      </div>
    </Router>
  );
}

export default App;