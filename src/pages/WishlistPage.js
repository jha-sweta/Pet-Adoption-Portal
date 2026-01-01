import React, { useState, useEffect } from 'react';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { db, auth } from '../firebase/config';
import PetCard from '../components/PetCard';

const WishlistPage = () => {
    const [wishlistPets, setWishlistPets] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchWishlist = async () => {
            if (!auth.currentUser) return;
            const userRef = doc(db, 'users', auth.currentUser.uid);
            const userSnap = await getDoc(userRef);

            if (userSnap.exists() && userSnap.data().wishlist?.length > 0) {
                const petIds = userSnap.data().wishlist;
                const petsQuery = query(collection(db, 'pets'), where('__name__', 'in', petIds));
                const petsSnapshot = await getDocs(petsQuery);
                setWishlistPets(petsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
            }
            setLoading(false);
        };
        fetchWishlist();
    }, []);

    if (loading) return <div>Loading your wishlist...</div>;

    return (
        <div>
            <h2>My Wishlist ❤️</h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px' }}>
                {wishlistPets.length > 0 ? (
                    wishlistPets.map(pet => <PetCard key={pet.id} pet={pet} user={auth.currentUser} />)
                ) : (
                    <p>Your wishlist is empty. Browse pets to add them!</p>
                )}
            </div>
        </div>
    );
};

export default WishlistPage;