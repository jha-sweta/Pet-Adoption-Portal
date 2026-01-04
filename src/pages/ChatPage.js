// import React, { useState, useEffect, useRef } from 'react';
// import { useParams, useNavigate } from 'react-router-dom';
// import { db, auth } from '../firebase/config';
// // Apne firebase config file ka sahi path dein
// import { 
//   collection, 
//   addDoc, 
//   query, 
//   orderBy, 
//   onSnapshot, 
//   serverTimestamp 
// } from 'firebase/firestore';
// import toast from 'react-hot-toast';

// const ChatPage = () => {
//   const { requestId } = useParams(); // URL se Request ID lenge
//   const [messages, setMessages] = useState([]);
//   const [newMessage, setNewMessage] = useState('');
//   const dummyDiv = useRef(null); // Auto-scroll ke liye
//   const navigate = useNavigate();

//   const currentUser = auth.currentUser;

//   // 1. Messages ko Real-time sunna (Listen)
//   useEffect(() => {
//     if (!requestId) return;

//     // Database path: chats -> {requestId} -> messages
//     const messagesRef = collection(db, "chats", requestId, "messages");
//     const q = query(messagesRef, orderBy("createdAt", "asc"));

//     const unsubscribe = onSnapshot(q, (snapshot) => {
//       const msgs = snapshot.docs.map(doc => ({
//         id: doc.id,
//         ...doc.data()
//       }));
//       setMessages(msgs);
//     });

//     return () => unsubscribe();
//   }, [requestId]);

//   // 2. Naya message aane par auto-scroll karna
//   useEffect(() => {
//     dummyDiv.current?.scrollIntoView({ behavior: "smooth" });
//   }, [messages]);

//   // 3. Message Bhejna
//   const sendMessage = async (e) => {
//     e.preventDefault();
//     if (!newMessage.trim()) return;

//     try {
//       const messagesRef = collection(db, "chats", requestId, "messages");
      
//       await addDoc(messagesRef, {
//         text: newMessage,
//         senderId: currentUser.uid,
//         senderName: currentUser.displayName || currentUser.email, // Name ya Email save karein
//         createdAt: serverTimestamp()
//       });

//       setNewMessage('');
//     } catch (error) {
//       console.error(error);
//       toast.error("Message send nahi hua!");
//     }
//   };

//   return (
//     <div className="container mt-4">
//       <div className="card shadow-sm" style={{ maxWidth: '600px', margin: '0 auto' }}>
        
//         {/* Header */}
//         <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
//           <h5 className="mb-0">Chat Room</h5>
//           <button onClick={() => navigate(-1)} className="btn btn-sm btn-light">Back</button>
//         </div>

//         {/* Chat Body (Messages) */}
//         <div className="card-body" style={{ height: '400px', overflowY: 'auto', backgroundColor: '#f8f9fa' }}>
//           {messages.length === 0 ? (
//             <p className="text-center text-muted mt-4">No messages yet. Say Hi! 👋</p>
//           ) : (
//             messages.map((msg) => {
//               const isMe = msg.senderId === currentUser?.uid;
//               return (
//                 <div 
//                   key={msg.id} 
//                   style={{ 
//                     display: 'flex', 
//                     justifyContent: isMe ? 'flex-end' : 'flex-start',
//                     marginBottom: '10px'
//                   }}
//                 >
//                   <div 
//                     style={{ 
//                       background: isMe ? '#007bff' : '#e9ecef',
//                       color: isMe ? 'white' : 'black',
//                       padding: '8px 12px', 
//                       borderRadius: '15px',
//                       maxWidth: '70%',
//                       fontSize: '14px'
//                     }}
//                   >
//                     {msg.text}
//                   </div>
//                 </div>
//               );
//             })
//           )}
//           {/* Invisible div for auto-scroll */}
//           <div ref={dummyDiv}></div>
//         </div>

//         {/* Footer (Input Box) */}
//         <div className="card-footer">
//           <form onSubmit={sendMessage} className="d-flex gap-2">
//             <input 
//               type="text" 
//               className="form-control"
//               value={newMessage}
//               onChange={(e) => setNewMessage(e.target.value)}
//               placeholder="Type a message..."
//             />
//             <button type="submit" className="btn btn-primary">Send</button>
//           </form>
//         </div>

//       </div>
//     </div>
//   );
// };

// export default ChatPage;
import 'bootstrap/dist/css/bootstrap.min.css';
import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { db, auth } from '../firebase/config';
import { 
  collection, 
  addDoc, 
  query, 
  orderBy, 
  onSnapshot, 
  serverTimestamp 
} from 'firebase/firestore';
import toast from 'react-hot-toast';

const ChatPage = () => {
  const { requestId } = useParams();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const dummyDiv = useRef(null);
  const navigate = useNavigate();

  const currentUser = auth.currentUser;

  useEffect(() => {
    if (!requestId) return;
    const messagesRef = collection(db, "chats", requestId, "messages");
    const q = query(messagesRef, orderBy("createdAt", "asc"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setMessages(msgs);
    });

    return () => unsubscribe();
  }, [requestId]);

  useEffect(() => {
    dummyDiv.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      const messagesRef = collection(db, "chats", requestId, "messages");
      
      await addDoc(messagesRef, {
        text: newMessage,
        senderId: currentUser.uid,
        senderName: currentUser.displayName || currentUser.email,
        createdAt: serverTimestamp()
      });

      setNewMessage('');
    } catch (error) {
      console.error(error);
      toast.error("Message send nahi hua!");
    }
  };

  return (
    <div className="container-fluid py-5" style={{ backgroundColor: '#f8f9fa', minHeight: '100vh' }}>
      <div className="card shadow-sm mx-auto border-0" style={{ maxWidth: '800px', borderRadius: '12px', overflow: 'hidden' }}>
        
        {/* Header - Green Background */}
        <div className="card-header border-0 py-3 px-4 d-flex justify-content-between align-items-center" style={{ backgroundColor: '#2d9d5d' }}>
          <h4 className="mb-0 text-white fw-bold">Chat Room</h4>
          <button 
            onClick={() => navigate(-1)} 
            className="btn btn-warning text-white px-3 d-flex align-items-center"
            style={{ backgroundColor: '#ffae35', border: 'none', borderRadius: '8px', fontWeight: '500' }}
          >
            <span style={{ marginRight: '5px' }}>←</span> Back
          </button>
        </div>

        {/* Chat Body */}
        <div className="card-body px-4" style={{ height: '500px', overflowY: 'auto', backgroundColor: '#ffffff' }}>
          {messages.length === 0 ? (
            <div className="d-flex flex-column align-items-center justify-content-center h-100 text-muted">
               <p>No messages yet. Say Hi! 👋</p>
            </div>
          ) : (
            messages.map((msg) => {
              const isMe = msg.senderId === currentUser?.uid;
              return (
                <div 
                  key={msg.id} 
                  className={`d-flex mb-3 ${isMe ? 'justify-content-end' : 'justify-content-start'}`}
                >
                  <div 
                    style={{ 
                      backgroundColor: isMe ? '#2d9d5d' : '#ffae35',
                      color: 'white',
                      padding: '12px 20px', 
                      borderRadius: isMe ? '25px 25px 5px 25px' : '25px 25px 25px 5px',
                      maxWidth: '75%',
                      fontSize: '15px',
                      boxShadow: '0 2px 5px rgba(0,0,0,0.05)'
                    }}
                  >
                    {msg.text}
                  </div>
                </div>
              );
            })
          )}
          <div ref={dummyDiv}></div>
        </div>

        {/* Footer - Input Box */}
        <div className="card-footer bg-white border-top-0 p-4">
          <form onSubmit={sendMessage} className="d-flex gap-2 align-items-center">
            <input 
              type="text" 
              className="form-control px-3 py-2"
              style={{ 
                borderRadius: '10px', 
                backgroundColor: '#fffcfc', 
                border: '1px solid #eee',
                fontSize: '16px' 
              }}
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type a message..."
            />
            <button 
              type="submit" 
              className="btn text-white px-4 py-2 d-flex align-items-center"
              style={{ 
                backgroundColor: '#2d9d5d', 
                borderRadius: '10px', 
                fontWeight: '500' 
              }}
            >
              <span style={{ marginRight: '8px', fontSize: '18px', transform: 'rotate(-20deg)' }}>➤</span> Send
            </button>
          </form>
        </div>

      </div>
    </div>
  );
};

export default ChatPage;