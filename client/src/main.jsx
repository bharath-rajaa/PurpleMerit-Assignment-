import { createRoot } from 'react-dom/client';
import { useState } from 'react';
import CreatorFlow from './CreatorFlow.jsx';
import Booking from './Booking.jsx';
import './styles.css';

function App() {
  const [session, setSession] = useState(null);
  return session
    ? <Booking session={session} onLogout={() => setSession(null)} />
    : <CreatorFlow onLogin={setSession} />;
}
createRoot(document.getElementById('root')).render(<App />);
