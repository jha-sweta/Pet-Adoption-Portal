// import React, { useState, useEffect } from 'react';
// import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
// import { db, auth } from '../firebase/config';
// import PetCard from '../components/PetCard';

// const WishlistPage = () => {
//     const [wishlistPets, setWishlistPets] = useState([]);
//     const [loading, setLoading] = useState(true);

//     useEffect(() => {
//         const fetchWishlist = async () => {
//             if (!auth.currentUser) return;
//             const userRef = doc(db, 'users', auth.currentUser.uid);
//             const userSnap = await getDoc(userRef);

//             if (userSnap.exists() && userSnap.data().wishlist?.length > 0) {
//                 const petIds = userSnap.data().wishlist;
//                 const petsQuery = query(collection(db, 'pets'), where('__name__', 'in', petIds));
//                 const petsSnapshot = await getDocs(petsQuery);
//                 setWishlistPets(petsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
//             }
//             setLoading(false);
//         };
//         fetchWishlist();
//     }, []);

//     if (loading) return <div>Loading your wishlist...</div>;

//     return (
//         <div>
//             <h2>My Wishlist ❤️</h2>
//             <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px' }}>
//                 {wishlistPets.length > 0 ? (
//                     wishlistPets.map(pet => <PetCard key={pet.id} pet={pet} user={auth.currentUser} />)
//                 ) : (
//                     <p>Your wishlist is empty. Browse pets to add them!</p>
//                 )}
//             </div>
//         </div>
//     );
// };

// export default WishlistPage;

import React, { useState, useEffect } from 'react';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { db, auth } from '../firebase/config';
import PetCard from '../components/PetCard';
import { FiHeart } from 'react-icons/fi'; // Importing heart icon

const WishlistPage = () => {
    const [wishlistPets, setWishlistPets] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchWishlist = async () => {
            if (!auth.currentUser) return;
            try {
                const userRef = doc(db, 'users', auth.currentUser.uid);
                const userSnap = await getDoc(userRef);

                if (userSnap.exists() && userSnap.data().wishlist?.length > 0) {
                    const petIds = userSnap.data().wishlist;
                    const petsQuery = query(collection(db, 'pets'), where('__name__', 'in', petIds));
                    const petsSnapshot = await getDocs(petsQuery);
                    setWishlistPets(petsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
                }
            } catch (error) {
                console.error("Error fetching wishlist:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchWishlist();
    }, []);

    if (loading) return (
        <div className="d-flex justify-content-center align-items-center" style={{ height: '80vh' }}>
            <div className="spinner-border text-success" role="status"></div>
        </div>
    );

    return (
        <div className="container py-5">
            {/* Styled Header matching image_788429.jpg */}
            <div className="d-flex align-items-center mb-5">
                <div 
                    className="d-flex justify-content-center align-items-center shadow-sm"
                    style={{ 
                        backgroundColor: '#fff', 
                        width: '50px', 
                        height: '50px', 
                        borderRadius: '12px',
                        marginRight: '15px'
                    }}
                >
                    <FiHeart size={24} color="#e74c3c" fill="#e74c3c" />
                </div>
                <h2 className="fw-bold mb-0" style={{ color: '#4a3636' }}>My Wishlist</h2>
            </div>

            {/* Responsive Grid */}
            <div className="row g-4">
                {wishlistPets.length > 0 ? (
                    wishlistPets.map(pet => (
                        <div key={pet.id} className="col-12 col-sm-6 col-lg-4 col-xl-3">
                            <PetCard pet={pet} user={auth.currentUser} />
                        </div>
                    ))
                ) : (
                    <div className="col-12 text-center py-5">
                        <div className="display-1 text-muted opacity-25 mb-4">❤️</div>
                        <h4 className="text-muted fw-bold">Your wishlist is empty</h4>
                        <p className="text-muted px-4">Browse pets to add them to your collection and find your new friend!</p>
                        <button 
                            className="btn btn-success mt-3 px-4 py-2"
                            style={{ backgroundColor: '#2d9d5d', border: 'none', borderRadius: '10px' }}
                            onClick={() => window.location.href = '/'}
                        >
                            Browse Pets
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default WishlistPage;