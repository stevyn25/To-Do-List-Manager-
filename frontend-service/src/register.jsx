import { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

export default function Register() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user'); // Default User

  const [errors, setErrors] = useState({});
  const navigate = useNavigate();
  const API_URL = import.meta.env.VITE_API_AUTH_URL || 'http://localhost:3001';

  const validate = () => {
    let tempErrors = {};
    let isValid = true;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!username) { tempErrors.username = "Username wajib diisi"; isValid = false; }
    
    if (!email) { 
        tempErrors.email = "Email wajib diisi"; isValid = false; 
    } else if (!emailRegex.test(email)) {
        tempErrors.email = "Format email salah"; isValid = false;
    }

    if (!password) { 
        tempErrors.password = "Password wajib diisi"; isValid = false; 
    } else if (password.length < 5) {
        tempErrors.password = "Password minimal 5 karakter"; isValid = false;
    }

    setErrors(tempErrors);
    return isValid;
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      await axios.post(`${API_URL}/auth/register`, { username, email, password, role });
      alert('Registrasi Berhasil! Silakan Login.');
      navigate('/');
    } catch (error) {
      setErrors({ general: error.response?.data?.message || 'Registrasi Gagal' });
    }
  };

  const inputStyle = (hasError) => ({
    display: 'block', width: '100%', margin: '8px 0', padding: '12px', borderRadius: '8px', 
    border: hasError ? '2px solid #ef4444' : '1px solid #d1d5db', boxSizing: 'border-box'
  });

  const errorTextStyle = { color: '#ef4444', fontSize: '12px', textAlign: 'left', display: 'block' };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#f3f4f6' }}>
      <div style={{ background: 'white', padding: '40px', borderRadius: '16px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', width: '100%', maxWidth: '400px', textAlign: 'center' }}>
        <h2 style={{ color: '#1f2937', marginBottom: '20px' }}>📝 Daftar Akun</h2>
        
        {errors.general && <div style={{ background: '#fee2e2', color: '#b91c1c', padding: '10px', borderRadius: '8px', marginBottom: '15px' }}>{errors.general}</div>}

        <form onSubmit={handleRegister}>
          <div>
            <input type="text" placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} style={inputStyle(!!errors.username)} />
            {errors.username && <span style={errorTextStyle}>{errors.username}</span>}
          </div>
          <div>
            <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} style={inputStyle(!!errors.email)} />
            {errors.email && <span style={errorTextStyle}>{errors.email}</span>}
          </div>
          <div>
            <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} style={inputStyle(!!errors.password)} />
            {errors.password && <span style={errorTextStyle}>{errors.password}</span>}
          </div>
          <div>
            <label style={{ display:'block', textAlign:'left', fontSize:'12px', color:'#6b7280', marginTop:'5px'}}>Pilih Role:</label>
            <select value={role} onChange={e => setRole(e.target.value)} style={inputStyle(false)}>
                <option value="user">User</option>
                <option value="admin">Admin</option>
            </select>
          </div>

          <button type="submit" style={{ width: '100%', padding: '12px', background: '#10b981', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', marginTop: '10px' }}>Daftar</button>
        </form>

        <p style={{ marginTop: '20px', fontSize: '14px', color: '#6b7280' }}>
          Sudah punya akun? <Link to="/" style={{ color: '#3b82f6', textDecoration: 'none', fontWeight: 'bold' }}>Login disini</Link>
        </p>
      </div>
    </div>
  );
}