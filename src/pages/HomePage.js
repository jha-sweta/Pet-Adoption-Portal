import React, { useState, useEffect } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase/config';
import PetCard from '../components/PetCard';

const HomePage = ({ user }) => {
  // Original list of all pets from Firestore
  const [allPets, setAllPets] = useState([]);
  // List of pets to be displayed after applying filters
  const [filteredPets, setFilteredPets] = useState([]);
  const [loading, setLoading] = useState(true);

  // State to hold the current filter values
  const [filters, setFilters] = useState({
    type: 'all',
    gender: 'all',
    vaccinated: 'all',
  });

  // 1. Fetch all pets from Firestore only once on component load
  useEffect(() => {
    const fetchPets = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'pets'));
        const petsData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setAllPets(petsData); // Store the original list
        setFilteredPets(petsData); // Initially, display all pets
      } catch (error) {
        console.error("Error fetching pets: ", error);
      } finally {
        setLoading(false);
      }
    };
    fetchPets();
  }, []);

  // 2. Apply filters whenever the 'filters' state changes
  useEffect(() => {
    let result = allPets;

    // Filter by type
    if (filters.type !== 'all') {
      result = result.filter(pet => pet.type === filters.type);
    }

    // Filter by gender
    if (filters.gender !== 'all') {
      result = result.filter(pet => pet.gender === filters.gender);
    }
    
    // Filter by vaccinated status
    if (filters.vaccinated !== 'all') {
      const isVaccinated = filters.vaccinated === 'true';
      result = result.filter(pet => pet.vaccinated === isVaccinated);
    }

    setFilteredPets(result);
  }, [filters, allPets]);


  // Handle change in any filter dropdown
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prevFilters => ({
      ...prevFilters,
      [name]: value,
    }));
  };

  if (loading) return <div>Loading pets...</div>;

  return (
    <div>
      <h1>Find Your New Friend</h1>

      {/* --- Filter UI Section --- */}
      <div style={filterContainerStyle}>
        <select name="type" value={filters.type} onChange={handleFilterChange} style={selectStyle}>
          <option value="all">All Types</option>
          <option value="dog">Dogs</option>
          <option value="cat">Cats</option>
          <option value="other">Other</option>
        </select>

        <select name="gender" value={filters.gender} onChange={handleFilterChange} style={selectStyle}>
          <option value="all">All Genders</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
        </select>
        
        <select name="vaccinated" value={filters.vaccinated} onChange={handleFilterChange} style={selectStyle}>
          <option value="all">Vaccination Status</option>
          <option value="true">Vaccinated</option>
          <option value="false">Not Vaccinated</option>
        </select>
      </div>
      {/* --- End of Filter UI --- */}


      <div className="pet-card-container" style={{ marginTop: '20px' }}>
        {filteredPets.length > 0 ? (
          filteredPets.map(pet => <PetCard key={pet.id} pet={pet} user={user} />)
        ) : (
          <p>No pets match your criteria. Try changing the filters!</p>
        )}
      </div>
    </div>
  );
};

// Some basic styles for the filter controls
const filterContainerStyle = {
  display: 'flex',
  gap: '15px',
  marginBottom: '20px',
  padding: '15px',
  backgroundColor: '#fff',
  borderRadius: '8px',
  boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
};

const selectStyle = {
  padding: '10px',
  fontSize: '1rem',
  borderRadius: '4px',
  border: '1px solid #ccc',
};


export default HomePage;