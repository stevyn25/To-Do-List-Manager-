import { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState('');
  const [category, setCategory] = useState('Cloud Computing');
  const [deadline, setDeadline] = useState('');
  const [status, setStatus] = useState('To Do');
  const [filterCategory, setFilterCategory] = useState('Semua');
  const [showAddForm, setShowAddForm] = useState(false);
  
  // State Edit
  const [editingTask, setEditingTask] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editDeadline, setEditDeadline] = useState('');
  const [editStatus, setEditStatus] = useState('To Do');

  const navigate = useNavigate();
  
  // Ambil data dari LocalStorage
  const token = localStorage.getItem('token');
  const userRole = localStorage.getItem('role');
  const userId = localStorage.getItem('userId');
  // [PERBAIKAN] Ambil Username (default 'User' jika kosong)
  const username = localStorage.getItem('username') || 'User'; 

  const API_URL = import.meta.env.VITE_API_TASK_URL || 'http://localhost:3002';

  const categories = ['Cloud Computing', 'Rekayasa Penyiaran Digital', 'SDR', 'Siskomsel', 'Literasi Manusia', 'Seminar Proposal'];
  const categoryColors = { 'Cloud Computing': '#f59e0b', 'Rekayasa Penyiaran Digital': '#10b981', 'SDR': '#8b5cf6', 'Siskomsel': '#3b82f6', 'Literasi Manusia': '#ec4899', 'Seminar Proposal': '#6366f1' };

  const fetchTasks = async () => {
    try {
      const res = await axios.get(`${API_URL}/tasks`, { headers: { Authorization: `Bearer ${token}` } });
      setTasks(res.data);
    } catch (error) { if (error.response?.status === 401) handleLogout(); }
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/tasks`, { title: newTask, category, deadline, status }, { headers: { Authorization: `Bearer ${token}` } });
      setNewTask(''); setDeadline(''); setShowAddForm(false); fetchTasks();
    } catch (error) { alert("Gagal tambah: " + error.response?.data?.message); }
  };

  const handleUpdate = async (id) => {
    try {
      await axios.put(`${API_URL}/tasks/${id}`, { title: editTitle, category: editCategory, deadline: editDeadline, status: editStatus }, { headers: { Authorization: `Bearer ${token}` } });
      setEditingTask(null); fetchTasks();
    } catch (error) { alert("Gagal update: " + error.response?.data?.message); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Hapus tugas ini?")) return;
    try { await axios.delete(`${API_URL}/tasks/${id}`, { headers: { Authorization: `Bearer ${token}` } }); fetchTasks(); } 
    catch (error) { alert("Gagal hapus: " + (error.response?.data?.message || "Error")); }
  };

  const handleLogout = () => { localStorage.clear(); navigate('/'); };

  const startEdit = (task) => {
    setEditingTask(task.id); setEditTitle(task.title); setEditCategory(task.category); setEditDeadline(task.deadline); setEditStatus(task.status);
  };

  useEffect(() => { if (!token) navigate('/'); else fetchTasks(); }, []);
  const filteredTasks = tasks.filter(t => filterCategory === 'Semua' || t.category === filterCategory);

  // --- STYLING KHUSUS DASHBOARD ---
  // Gunakan 'fixed' + 'overflow-y: auto' agar dashboard:
  // 1. Memenuhi layar (Full Width & Height)
  // 2. Konten tetap di tengah (Center)
  // 3. Bisa discroll jika konten panjang
  const pageContainerStyle = {
    position: 'fixed',      // Paksa keluar dari flow global CSS
    top: 0, left: 0, right: 0, bottom: 0,
    background: '#f3f4f6',
    display: 'flex',
    justifyContent: 'center', // Tengah Horizontal
    alignItems: 'flex-start', // Mulai dari atas
    paddingTop: '40px',
    paddingBottom: '40px',
    overflowY: 'auto',        // Aktifkan scroll
    zIndex: 10
  };

  const contentCardStyle = {
    width: '100%',
    maxWidth: '900px',
    background: 'white',
    borderRadius: '16px',
    padding: '30px',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
    margin: '0 20px', // Jarak aman di layar kecil
    position: 'relative'
  };

  return (
    <div style={pageContainerStyle}>
      <div style={contentCardStyle}>
        
        {/* Header dengan Username & Role */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', borderBottom: '2px solid #f3f4f6', paddingBottom: '15px' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '28px', color: '#1f2937' }}>Task Scheduler</h1>
            <p style={{ margin: '8px 0 0 0', color: '#6b7280', fontSize: '16px' }}>
              Selamat datang, <strong style={{ color: '#111827', fontSize: '18px' }}>{username}</strong> 
              
              {/* Badge Role */}
              <span style={{ 
                marginLeft: '10px', 
                padding: '4px 10px', 
                background: userRole === 'admin' ? '#fee2e2' : '#dbeafe', 
                color: userRole === 'admin' ? '#b91c1c' : '#1e40af', 
                borderRadius: '6px', 
                fontSize: '12px', 
                fontWeight: 'bold',
                textTransform: 'uppercase'
              }}>
                {userRole}
              </span>
            </p>
          </div>
          <button onClick={handleLogout} style={{ border: '1px solid #ef4444', color: '#ef4444', background: 'white', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>Logout</button>
        </div>

        {/* Filter & Tombol Tambah */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
            <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)} style={{ padding: '10px', borderRadius: '8px', border: '1px solid #d1d5db' }}>
                <option value="Semua">📂 Semua Kategori</option>
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <button onClick={() => setShowAddForm(!showAddForm)} style={{ background: '#3b82f6', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
                {showAddForm ? '❌ Tutup Form' : '➕ Tambah Tugas'}
            </button>
        </div>

        {/* Form Tambah */}
        {showAddForm && (
          <div style={{ background: '#f9fafb', padding: '20px', borderRadius: '12px', marginBottom: '20px', border: '1px solid #e5e7eb' }}>
            <form onSubmit={handleAddTask}>
              <input type="text" value={newTask} onChange={e => setNewTask(e.target.value)} placeholder="Judul Tugas..." required style={{ width: '100%', padding: '10px', marginBottom: '10px', borderRadius: '6px', border: '1px solid #d1d5db', boxSizing:'border-box' }} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
                <select value={category} onChange={e => setCategory(e.target.value)} style={{ padding: '10px', borderRadius: '6px', border: '1px solid #d1d5db' }}>{categories.map(c => <option key={c} value={c}>{c}</option>)}</select>
                <input type="date" value={deadline} onChange={e => setDeadline(e.target.value)} required style={{ padding: '10px', borderRadius: '6px', border: '1px solid #d1d5db' }} />
              </div>
              <div style={{ marginBottom: '15px' }}>
                  <label style={{ marginRight: '15px' }}><input type="radio" name="status" value="To Do" checked={status === 'To Do'} onChange={() => setStatus('To Do')} /> To Do</label>
                  <label><input type="radio" name="status" value="On Progress" checked={status === 'On Progress'} onChange={() => setStatus('On Progress')} /> On Progress</label>
              </div>
              <button type="submit" style={{ width: '100%', background: '#10b981', color: 'white', padding: '12px', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>💾 Simpan Tugas</button>
            </form>
          </div>
        )}

        {/* List Tugas */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          {filteredTasks.length === 0 && <p style={{ textAlign: 'center', color: '#9ca3af', padding: '20px' }}>Tidak ada tugas.</p>}
          
          {filteredTasks.map(task => (
            <div key={task.id} style={{ background: 'white', border: '1px solid #e5e7eb', borderRadius: '10px', padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
              
              {editingTask === task.id ? (
                <div style={{ width: '100%' }}>
                    <input type="text" value={editTitle} onChange={e => setEditTitle(e.target.value)} style={{ width: '100%', padding: '8px', marginBottom: '10px', boxSizing: 'border-box' }} />
                    <div style={{ display: 'flex', gap: '10px', marginBottom: '10px', flexWrap: 'wrap' }}>
                        <select value={editCategory} onChange={e => setEditCategory(e.target.value)} style={{ padding: '8px' }}>{categories.map(c => <option key={c} value={c}>{c}</option>)}</select>
                        <select value={editStatus} onChange={e => setEditStatus(e.target.value)} style={{ padding: '8px' }}>
                            <option value="To Do">To Do</option>
                            <option value="On Progress">On Progress</option>
                        </select>
                        <input type="date" value={editDeadline} onChange={e => setEditDeadline(e.target.value)} style={{ padding: '8px' }} />
                    </div>
                    <button onClick={() => handleUpdate(task.id)} style={{ background: '#10b981', color: 'white', padding: '8px 16px', border: 'none', borderRadius: '4px', cursor: 'pointer', marginRight: '8px' }}>Simpan</button>
                    <button onClick={() => setEditingTask(null)} style={{ background: '#6b7280', color: 'white', padding: '8px 16px', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Batal</button>
                </div>
              ) : (
                <>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ margin: '0 0 10px 0', color: '#111827', fontSize: '18px' }}>{task.title}</h3>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                      <span style={{ background: categoryColors[task.category] || '#999', color: 'white', padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: '500' }}>{task.category}</span>
                      <span style={{ background: task.status === 'To Do' ? '#9ca3af' : '#3b82f6', color: 'white', padding: '4px 10px', borderRadius: '4px', fontSize: '12px', fontWeight: '500' }}>{task.status}</span>
                      <span style={{ fontSize: '13px', color: '#6b7280' }}>📅 {task.deadline}</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    {(userRole === 'admin' || String(task.owner_id) === String(userId)) && (
                        <button onClick={() => startEdit(task)} title="Edit" style={{ background: '#fbbf24', border: 'none', padding: '8px', borderRadius: '6px', cursor: 'pointer' }}>✏️</button>
                    )}
                    {userRole === 'admin' && (
                        <button onClick={() => handleDelete(task.id)} title="Hapus" style={{ background: '#ef4444', color: 'white', border: 'none', padding: '8px', borderRadius: '6px', cursor: 'pointer' }}>🗑️</button>
                    )}
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}