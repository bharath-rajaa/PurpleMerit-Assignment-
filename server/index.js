import express from 'express';
import { randomUUID } from 'node:crypto';

const app = express();
app.use(express.json());

// Mock data, held in memory (resets on restart)
const user = { email: 'demo@example.com', password: 'demo1234', name: 'Demo User' };
const slots = ['09:00', '11:00', '14:00', '16:00'];
const sessions = new Set();
const bookings = [];

app.post('/api/login', (req, res) => {
  const { email, password } = req.body ?? {};
  if (email !== user.email || password !== user.password)
    return res.status(401).json({ error: 'Email or password is incorrect.' });
  const token = randomUUID();
  sessions.add(token);
  res.json({ token, name: user.name });
});

app.use('/api', (req, res, next) =>
  sessions.has(req.headers.authorization) ? next() : res.status(401).json({ error: 'Please log in again.' }));

app.get('/api/slots', (req, res) =>
  res.json(slots.filter(t => !bookings.some(b => b.date === req.query.date && b.time === t))));

app.post('/api/bookings', (req, res) => {
  const { date, time } = req.body ?? {};
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !slots.includes(time))
    return res.status(400).json({ error: 'Choose a date and time.' });
  if (bookings.some(b => b.date === date && b.time === time))
    return res.status(409).json({ error: 'That time was just booked. Choose another.' });
  const booking = { id: randomUUID(), date, time };
  bookings.push(booking);
  res.status(201).json(booking);
});

app.listen(4000, () => console.log('API on http://localhost:4000'));
