
import React, { useState } from 'react';

export default function App() {
  const [view, setView] = useState('login'); // login, signup, dashboard
  const [userRole, setUserRole] = useState('');
  const [userName, setUserName] = useState('');
  
  // Login Form States
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Signup Form States
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await response.json();
      
      if (response.ok) {
        setUserRole(data.role);
        setUserName(data.name);
        setView('dashboard');
      } else {
        alert(data.message || 'Login failed.');
      }
    } catch (err) {
      alert('Cannot connect to backend server. Is it running?');
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:5000/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, address, password }),
      });
      const data = await response.json();

      if (response.ok) {
        alert('Account created successfully! Please log in.');
        setView('login');
      } else {
        alert(data.message || 'Signup failed.');
      }
    } catch (err) {
      alert('Cannot connect to backend server. Is it running?');
    }
  };

  const handleLogout = () => {
    setUserRole('');
    setUserName('');
    setView('login');
  };

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', padding: '40px', maxWidth: '500px', margin: '0 auto' }}>
      
      {/* --- LOGIN VIEW --- */}
      {view === 'login' && (
        <form onSubmit={handleLogin} style={{ border: '1px solid #ccc', padding: '20px', borderRadius: '8px' }}>
          <h2>Sign In</h2>
          <div style={{ marginBottom: '12px' }}>
            <label>Email: </label>
            <input type="email" style={{ width: '100%', padding: '8px', marginTop: '4px' }} value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} required />
          </div>
          <div style={{ marginBottom: '12px' }}>
            <label>Password: </label>
            <input type="password" style={{ width: '100%', padding: '8px', marginTop: '4px' }} value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} required />
          </div>
          <button type="submit" style={{ width: '100%', padding: '10px', background: '#007bff', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Login</button>
          <p style={{ marginTop: '15px', textAlign: 'center' }}>
            New user? <button type="button" onClick={() => setView('signup')} style={{ background: 'none', border: 'none', color: '#007bff', cursor: 'pointer', textDecoration: 'underline' }}>Sign up here</button>
          </p>
        </form>
      )}

      {/* --- SIGNUP VIEW --- */}
      {view === 'signup' && (
        <form onSubmit={handleSignup} style={{ border: '1px solid #ccc', padding: '20px', borderRadius: '8px' }}>
          <h2>Normal User Registration</h2>
          <div style={{ marginBottom: '12px' }}>
            <label>Full Name: (Min 20 characters)</label>
            <input type="text" style={{ width: '100%', padding: '8px', marginTop: '4px' }} value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div style={{ marginBottom: '12px' }}>
            <label>Email Address: </label>
            <input type="email" style={{ width: '100%', padding: '8px', marginTop: '4px' }} value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div style={{ marginBottom: '12px' }}>
            <label>Address: (Max 400 characters)</label>
            <textarea style={{ width: '100%', padding: '8px', marginTop: '4px', height: '60px' }} value={address} onChange={(e) => setAddress(e.target.value)} required />
          </div>
          <div style={{ marginBottom: '12px' }}>
            <label>Password: (8-16 chars, 1 Uppercase, 1 Special)</label>
            <input type="password" style={{ width: '100%', padding: '8px', marginTop: '4px' }} value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          <button type="submit" style={{ width: '100%', padding: '10px', background: '#28a745', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Register</button>
          <p style={{ marginTop: '15px', textAlign: 'center' }}>
            Already have an account? <button type="button" onClick={() => setView('login')} style={{ background: 'none', border: 'none', color: '#007bff', cursor: 'pointer', textDecoration: 'underline' }}>Log In</button>
          </p>
        </form>
      )}

      {/* --- DASHBOARD VIEW --- */}
      {view === 'dashboard' && (
        <div style={{ border: '1px solid #ccc', padding: '20px', borderRadius: '8px', textAlign: 'center' }}>
          <h2>Welcome, {userName}!</h2>
          <p style={{ background: '#e2e3e5', padding: '8px', borderRadius: '4px' }}>Logged in as: <strong>{userRole}</strong></p>
          <p style={{ color: '#666', margin: '20px 0' }}>This is your role-specific authenticated panel dashboard landing zone.</p>
          <button onClick={handleLogout} style={{ padding: '10px 20px', background: '#dc3545', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Log Out</button>
        </div>
      )}

    </div>
  );
}