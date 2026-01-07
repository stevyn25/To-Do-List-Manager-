import { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  
  // Gunakan variabel environment jika ada
  const API_URL = import.meta.env.VITE_API_AUTH_URL || 'http://localhost:3001';

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API_URL}/auth/login`, {
        email: email,
        password: password
      });
      
      // Simpan Token
      localStorage.setItem('token', res.data.token);
      
      // Simpan Username & Role (PENTING untuk Dashboard)
      if (res.data.user) {
          localStorage.setItem('role', res.data.user.role);
          localStorage.setItem('userId', res.data.user.id);
          localStorage.setItem('username', res.data.user.username); // <--- INI KUNCINYA
      }
      
      alert('Login Berhasil!');
      navigate('/dashboard');
    } catch (error) {
      alert('Login Gagal: ' + (error.response?.data?.message || error.message));
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', width: '100vw' }}>
      <div style={{ padding: '40px', textAlign: 'center', background: 'white', borderRadius: '16px', boxShadow: '0 4px 10px rgba(0,0,0,0.1)', width: '300px' }}>
        <h2 style={{color: '#333'}}>🔐 Login System</h2>
        <form onSubmit={handleLogin}>
          <input 
            type="email" placeholder="Email" value={email} 
            onChange={e => setEmail(e.target.value)} required 
            style={{ display: 'block', width: '100%', marginBottom: '10px', padding: '10px', boxSizing: 'border-box' }}
          />
          <input 
            type="password" placeholder="Password" value={password} 
            onChange={e => setPassword(e.target.value)} required 
            style={{ display: 'block', width: '100%', marginBottom: '20px', padding: '10px', boxSizing: 'border-box' }}
          />
          <button type="submit" style={{ padding: '10px 20px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', width: '100%' }}>Masuk</button>
        </form>
        <p style={{marginTop: '15px', fontSize: '14px', color: '#666'}}>
            Belum punya akun? <Link to="/register" style={{color: '#3b82f6'}}>Daftar disini</Link>
        </p>
      </div>
    </div>
  );
}