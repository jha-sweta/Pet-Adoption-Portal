// import { useEffect, useRef } from 'react';
// import { db } from '../firebase/config'; // Config path check kar lena
// import { collection, query, where, onSnapshot, orderBy, limit } from 'firebase/firestore';
// import toast from 'react-hot-toast';
// import { useLocation } from 'react-router-dom';

// const NotificationListener = ({ user }) => {
//   const location = useLocation();
//   // Yeh track karega ki hum kin chats ko sun rahe hain taaki duplicate listeners na banein
//   const listeningRequestIds = useRef(new Set()); 

//   useEffect(() => {
//     if (!user) return;

//     const unsubs = []; // Cleanup ke liye saare unsubscribe functions yahan rakhenge

//     // --- Helper Function: Har Chat Room par listener lagane ke liye ---
//     const setupChatListener = (requestId) => {
//       // Agar is request par pehle se listener laga hai, toh wapas mat lagao
//       if (listeningRequestIds.current.has(requestId)) return;
      
//       listeningRequestIds.current.add(requestId);

//       // Sirf sabse latest message suno
//       const q = query(
//         collection(db, 'chats', requestId, 'messages'),
//         orderBy('createdAt', 'desc'),
//         limit(1)
//       );

//       const unsub = onSnapshot(q, (snapshot) => {
//         if (snapshot.empty) return;
        
//         // Check karo kya naya message aaya hai?
//         snapshot.docChanges().forEach((change) => {
//           if (change.type === 'added') {
//             const msg = change.doc.data();
            
//             // Notification dikhane ki Conditions:
//             // 1. Message maine khud nahi bheja ho (Sender ID != My ID)
//             // 2. Main abhi usi chat room mein na hoon (URL check)
//             // 3. Message abhi-abhi aaya ho (purane messages par notify mat karo)
            
//             const isNotMe = msg.senderId !== user.uid;
//             const isNotCurrentPage = !location.pathname.includes(requestId);
//             const isRecent = msg.createdAt ? (Date.now() - msg.createdAt.toMillis() < 5000) : true; // 5 seconds purana max

//             if (isNotMe && isNotCurrentPage && isRecent) {
//               // Sound Bajao 🔔
//               const audio = new Audio('https://codeskulptor-demos.commondatastorage.googleapis.com/pang/pop.mp3');
//               audio.play().catch(e => console.log("Audio play failed"));

//               // Toast Dikhao 💬
//               toast(`📩 New message from ${msg.senderName || 'User'}: "${msg.text.substring(0, 15)}..."`, {
//                 duration: 5000,
//                 position: 'top-right',
//                 style: {
//                   border: '1px solid #713200',
//                   padding: '16px',
//                   color: '#713200',
//                   background: '#FFFAEE'
//                 },
//               });
//             }
//           }
//         });
//       });
//       unsubs.push(unsub);
//     };

//     // --- Main Logic: Pata karo user ki kaunsi chats active hain ---

//     // 1. Agar main Adopter hoon: Meri bheji hui requests dhoondho
//     const q1 = query(collection(db, 'adoptionRequests'), where('userId', '==', user.uid));
//     const unsub1 = onSnapshot(q1, (snapshot) => {
//       snapshot.docs.forEach(doc => setupChatListener(doc.id));
//     });
//     unsubs.push(unsub1);

//     // 2. Agar main Owner hoon: Meri pets ke liye aayi hui requests dhoondho
//     const q2 = query(collection(db, 'adoptionRequests'), where('petOwnerId', '==', user.uid));
//     const unsub2 = onSnapshot(q2, (snapshot) => {
//       snapshot.docs.forEach(doc => setupChatListener(doc.id));
//     });
//     unsubs.push(unsub2);

//     // Cleanup: Jab user logout kare ya component hate, toh sunna band karo
//     return () => {
//       unsubs.forEach(u => u());
//       listeningRequestIds.current.clear();
//     };
//   }, [user, location.pathname]); // Location badalne par (page change) logic re-check hoga

//   return null; // Yeh component screen par kuch dikhata nahi hai (invisible)
// };

// export default NotificationListener;
import 'bootstrap/dist/css/bootstrap.min.css';
import { useEffect, useRef } from 'react';
import { db } from '../firebase/config'; 
import { collection, query, where, onSnapshot, orderBy, limit } from 'firebase/firestore';
import toast from 'react-hot-toast';
import { useLocation } from 'react-router-dom';

const NotificationListener = ({ user }) => {
  const location = useLocation();
  const listeningRequestIds = useRef(new Set()); 

  useEffect(() => {
    if (!user) return;

    const unsubs = []; 

    const setupChatListener = (requestId) => {
      if (listeningRequestIds.current.has(requestId)) return;
      
      listeningRequestIds.current.add(requestId);

      const q = query(
        collection(db, 'chats', requestId, 'messages'),
        orderBy('createdAt', 'desc'),
        limit(1)
      );

      const unsub = onSnapshot(q, (snapshot) => {
        if (snapshot.empty) return;
        
        snapshot.docChanges().forEach((change) => {
          if (change.type === 'added') {
            const msg = change.doc.data();
            
            const isNotMe = msg.senderId !== user.uid;
            const isNotCurrentPage = !location.pathname.includes(requestId);
            const isRecent = msg.createdAt ? (Date.now() - msg.createdAt.toMillis() < 5000) : true; 

            if (isNotMe && isNotCurrentPage && isRecent) {
              // Notification Sound
              const audio = new Audio('https://codeskulptor-demos.commondatastorage.googleapis.com/pang/pop.mp3');
              audio.play().catch(e => console.log("Audio play failed"));

              // Styled Toast matching the PetAdopt Theme
              toast.custom((t) => (
                <div
                  className={`${
                    t.visible ? 'animate-enter' : 'animate-leave'
                  } max-w-md w-full bg-white shadow-lg rounded-lg pointer-events-auto flex ring-1 ring-black ring-opacity-5`}
                  style={{ 
                    borderLeft: '5px solid #2d9d5d', 
                    background: '#fff',
                    borderRadius: '12px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
                  }}
                >
                  <div className="flex-1 w-0 p-4">
                    <div className="flex items-start">
                      <div className="flex-shrink-0 pt-0.5">
                        <span style={{ fontSize: '24px' }}>📩</span>
                      </div>
                      <div className="ml-3 flex-1">
                        <p className="text-sm font-bold" style={{ color: '#2d9d5d', marginBottom: '2px' }}>
                          New Message
                        </p>
                        <p className="text-sm font-medium text-gray-900">
                          {msg.senderName || 'User'}
                        </p>
                        <p className="mt-1 text-sm text-gray-500 italic">
                          "{msg.text.substring(0, 30)}{msg.text.length > 30 ? '...' : ''}"
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex border-l border-gray-200">
                    <button
                      onClick={() => toast.dismiss(t.id)}
                      className="w-full border border-transparent rounded-none rounded-r-lg p-4 flex items-center justify-center text-sm font-medium text-gray-400 hover:text-gray-500 focus:outline-none"
                    >
                      Close
                    </button>
                  </div>
                </div>
              ), { duration: 5000, position: 'top-right' });
            }
          }
        });
      });
      unsubs.push(unsub);
    };

    const q1 = query(collection(db, 'adoptionRequests'), where('userId', '==', user.uid));
    const unsub1 = onSnapshot(q1, (snapshot) => {
      snapshot.docs.forEach(doc => setupChatListener(doc.id));
    });
    unsubs.push(unsub1);

    const q2 = query(collection(db, 'adoptionRequests'), where('petOwnerId', '==', user.uid));
    const unsub2 = onSnapshot(q2, (snapshot) => {
      snapshot.docs.forEach(doc => setupChatListener(doc.id));
    });
    unsubs.push(unsub2);

    return () => {
      unsubs.forEach(u => u());
      listeningRequestIds.current.clear();
    };
  }, [user, location.pathname]); 

  return null; 
};

export default NotificationListener;