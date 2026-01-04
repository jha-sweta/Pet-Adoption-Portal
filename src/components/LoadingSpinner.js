// import React from 'react';

// const LoadingSpinner = () => {
//   return (
//     <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
//       <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}>
//         <span className="visually-hidden">Loading...</span>
//       </div>
//     </div>
//   );
// };

// export default LoadingSpinner;
import 'bootstrap/dist/css/bootstrap.min.css';
import React from 'react';

const LoadingSpinner = () => {
  return (
    <div 
      style={{ 
        display: 'flex', 
        flexDirection: 'column',
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '60vh' 
      }}
    >
      <div className="position-relative d-flex justify-content-center align-items-center">
        {/* Main Spinner matching the green theme */}
        <div 
          className="spinner-border" 
          role="status" 
          style={{ 
            width: '4rem', 
            height: '4rem', 
            color: '#2d9d5d',
            borderWidth: '0.25em'
          }}
        >
          <span className="visually-hidden">Loading...</span>
        </div>

        {/* Themed Paw Icon in the center */}
        <div 
          className="position-absolute" 
          style={{ fontSize: '1.5rem', animation: 'pulse 1.5s infinite' }}
        >
          🐾
        </div>
      </div>

      <p 
        className="mt-3 fw-bold" 
        style={{ color: '#2d9d5d', letterSpacing: '1px', fontSize: '0.9rem' }}
      >
        FETCHING DATA...
      </p>

      {/* Adding a small CSS animation for the paw pulse */}
      <style>
        {`
          @keyframes pulse {
            0% { transform: scale(0.9); opacity: 0.7; }
            50% { transform: scale(1.1); opacity: 1; }
            100% { transform: scale(0.9); opacity: 0.7; }
          }
        `}
      </style>
    </div>
  );
};

export default LoadingSpinner;