import { useState } from 'react';
import { api } from './api.js';

export default function Login({ onLogin }) {
  const [error, setError] = useState('');
  async function submit(e) {
    e.preventDefault();
    try {
      onLogin(await api('/login', { body: Object.fromEntries(new FormData(e.target)) }));
    } catch (err) { setError(err.message); }
  }
  return (
    <form className="card" onSubmit={submit}>
      <h1>Log in</h1>
      <label>Email<input name="email" type="email" required /></label>
      <label>Password<input name="password" type="password" required /></label>
      {error && <p role="alert">{error}</p>}
      <button>Log in</button>
    </form>
  );
}
