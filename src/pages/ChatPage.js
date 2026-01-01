import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { db, auth } from '../firebase/config';
// Apne firebase config file ka sahi path dein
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
  const { requestId } = useParams(); // URL se Request ID lenge
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const dummyDiv = useRef(null); // Auto-scroll ke liye
  const navigate = useNavigate();

  const currentUser = auth.currentUser;

  // 1. Messages ko Real-time sunna (Listen)
  useEffect(() => {
    if (!requestId) return;

    // Database path: chats -> {requestId} -> messages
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

  // 2. Naya message aane par auto-scroll karna
  useEffect(() => {
    dummyDiv.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // 3. Message Bhejna
  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      const messagesRef = collection(db, "chats", requestId, "messages");
      
      await addDoc(messagesRef, {
        text: newMessage,
        senderId: currentUser.uid,
        senderName: currentUser.displayName || currentUser.email, // Name ya Email save karein
        createdAt: serverTimestamp()
      });

      setNewMessage('');
    } catch (error) {
      console.error(error);
      toast.error("Message send nahi hua!");
    }
  };

  return (
    <div className="container mt-4">
      <div className="card shadow-sm" style={{ maxWidth: '600px', margin: '0 auto' }}>
        
        {/* Header */}
        <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
          <h5 className="mb-0">Chat Room</h5>
          <button onClick={() => navigate(-1)} className="btn btn-sm btn-light">Back</button>
        </div>

        {/* Chat Body (Messages) */}
        <div className="card-body" style={{ height: '400px', overflowY: 'auto', backgroundColor: '#f8f9fa' }}>
          {messages.length === 0 ? (
            <p className="text-center text-muted mt-4">No messages yet. Say Hi! 👋</p>
          ) : (
            messages.map((msg) => {
              const isMe = msg.senderId === currentUser?.uid;
              return (
                <div 
                  key={msg.id} 
                  style={{ 
                    display: 'flex', 
                    justifyContent: isMe ? 'flex-end' : 'flex-start',
                    marginBottom: '10px'
                  }}
                >
                  <div 
                    style={{ 
                      background: isMe ? '#007bff' : '#e9ecef',
                      color: isMe ? 'white' : 'black',
                      padding: '8px 12px', 
                      borderRadius: '15px',
                      maxWidth: '70%',
                      fontSize: '14px'
                    }}
                  >
                    {msg.text}
                  </div>
                </div>
              );
            })
          )}
          {/* Invisible div for auto-scroll */}
          <div ref={dummyDiv}></div>
        </div>

        {/* Footer (Input Box) */}
        <div className="card-footer">
          <form onSubmit={sendMessage} className="d-flex gap-2">
            <input 
              type="text" 
              className="form-control"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type a message..."
            />
            <button type="submit" className="btn btn-primary">Send</button>
          </form>
        </div>

      </div>
    </div>
  );
};

export default ChatPage;