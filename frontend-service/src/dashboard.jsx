import { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

// --- KOMPONEN CUSTOM DROPDOWN ---
const CustomDropdown = ({ label, options, value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [dropdownRef]);

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', position: 'relative' }} ref={dropdownRef}>
      {label && <label style={{ fontWeight: 'bold', color: '#374151', fontSize: '14px' }}>{label}:</label>}
      <div 
        onClick={() => setIsOpen(!isOpen)}
        style={{
          padding: '6px 12px',
          borderRadius: '6px',
          border: '1px solid #d1d5db',
          background: 'white',
          cursor: 'pointer',
          minWidth: '140px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '14px',
          userSelect: 'none',
          boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
        }}
      >
        <span>{value}</span>
        <span style={{ fontSize: '10px', color: '#9ca3af', transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: '0.2s' }}>▼</span>
      </div>
      {isOpen && (
        <div style={{
          position: 'absolute',
          top: '100%',
          right: 0,
          marginTop: '5px',
          background: 'white',
          border: '1px solid #e5e7eb',
          borderRadius: '8px',
          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
          zIndex: 50,
          minWidth: '100%',
          width: 'max-content',
          overflow: 'hidden',
          maxHeight: '200px',
          overflowY: 'auto'
        }}>
          {options.map((opt, idx) => (
            <div 
              key={idx}
              onClick={() => { onChange(opt); setIsOpen(false); }}
              style={{
                padding: '8px 16px', 
                cursor: 'pointer',
                fontSize: '14px',
                color: '#374151',
                background: value === opt ? '#f3f4f6' : 'white',
                borderBottom: idx !== options.length - 1 ? '1px solid #f9fafb' : 'none',
                transition: 'background 0.2s',
                whiteSpace: 'nowrap'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = '#f9fafb'}
              onMouseLeave={(e) => e.currentTarget.style.background = value === opt ? '#f3f4f6' : 'white'}
            >
              {opt}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  
  // --- STATE FILTER ---
  const [usersList, setUsersList] = useState([]); 
  const [selectedUser, setSelectedUser] = useState('Semua'); 
  const [selectedStatus, setSelectedStatus] = useState('Semua'); 

  // --- STATE FORM INPUT ---
  const [newTask, setNewTask] = useState('');
  const [category, setCategory] = useState(''); 
  const [deadline, setDeadline] = useState('');
  const [status, setStatus] = useState('To Do');
  const [showAddForm, setShowAddForm] = useState(false); 
  
  // [BARU] State untuk Mode Edit
  const [isEditing, setIsEditing] = useState(false);
  const [editTaskId, setEditTaskId] = useState(null);

  const navigate = useNavigate();
  
  const token = localStorage.getItem('token');
  const userRole = localStorage.getItem('role');
  const username = localStorage.getItem('username') || 'User';

  const API_TASK_URL = import.meta.env.VITE_API_TASK_URL || 'http://localhost:3002';
  const API_AUTH_URL = import.meta.env.VITE_API_AUTH_URL || 'http://localhost:3001'; 

  const categories = [
    'Cloud Computing', 'Rekayasa Penyiaran Digital', 'SDR', 
    'Siskomsel', 'Literasi Manusia', 'Seminar Proposal'
  ];

  useEffect(() => {
    if (userRole === 'admin') {
        if (!isEditing) setCategory(''); // Hanya reset jika tidak sedang edit
    } else {
        if (!isEditing) setCategory('Cloud Computing');
    }
  }, [userRole, isEditing]);

  const getCategoryColor = (cat) => {
    switch (cat) {
        case 'Cloud Computing': return '#3b82f6'; 
        case 'SDR': return '#eab308'; 
        case 'Siskomsel': return '#f97316'; 
        case 'Rekayasa Penyiaran Digital': return '#ec4899'; 
        case 'Literasi Manusia': return '#854d0e'; 
        case 'Seminar Proposal': return '#8b5cf6'; 
        default: return '#64748b'; 
    }
  };

  const fetchUsers = async () => {
    if (userRole !== 'admin') return;
    try {
      const res = await axios.get(`${API_AUTH_URL}/auth/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsersList(res.data);
    } catch (error) {
      console.error("Gagal ambil data user:", error);
    }
  };

  const fetchTasks = async () => {
    try {
      const res = await axios.get(`${API_TASK_URL}/tasks`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const myTasks = userRole === 'admin' 
        ? res.data 
        : res.data.filter(t => t.owner_id === username);
      
      setTasks(myTasks);
    } catch (error) {
      if (error.response?.status === 401) handleLogout();
    }
  };

  // [MODIFIKASI] Handle Submit (Bisa Create atau Update)
  const handleSubmitTask = async (e) => {
    e.preventDefault();
    
    const taskData = { 
        title: newTask, category, deadline, status, owner_id: username 
    };

    try {
      if (isEditing) {
        // --- LOGIKA UPDATE (PUT) ---
        await axios.put(`${API_TASK_URL}/tasks/${editTaskId}`, taskData, { 
            headers: { Authorization: `Bearer ${token}` } 
        });
        alert('Tugas berhasil diperbarui!');
        setIsEditing(false);
        setEditTaskId(null);
      } else {
        // --- LOGIKA CREATE (POST) ---
        await axios.post(`${API_TASK_URL}/tasks`, taskData, { 
            headers: { Authorization: `Bearer ${token}` } 
        });
        alert('Tugas berhasil ditambahkan!');
      }
      
      // Reset Form
      setNewTask(''); setDeadline(''); setStatus('To Do'); 
      setCategory(userRole === 'admin' ? '' : 'Cloud Computing');
      setShowAddForm(false); // Tutup form setelah simpan
      fetchTasks();

    } catch (error) { 
      alert("Gagal: " + (error.response?.data?.message || error.message)); 
    }
  };

  // [BARU] Fungsi Klik Tombol Edit
  const handleEditClick = (task) => {
    setNewTask(task.title);
    setCategory(task.category);
    setDeadline(task.deadline);
    setStatus(task.status);
    
    setIsEditing(true);
    setEditTaskId(task.id);
    setShowAddForm(true); // Buka form
    
    // Scroll ke atas agar user lihat formnya
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // [BARU] Fungsi Batal Edit
  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditTaskId(null);
    setNewTask(''); setDeadline(''); setStatus('To Do'); 
    setCategory(userRole === 'admin' ? '' : 'Cloud Computing');
    setShowAddForm(false);
  };

  const handleDeleteTask = async (id) => {
    if (!window.confirm("Yakin ingin menghapus tugas ini?")) return;
    try {
        await axios.delete(`${API_TASK_URL}/tasks/${id}`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        fetchTasks(); 
    } catch (error) {
        alert("Gagal menghapus: " + (error.response?.data?.message || error.message));
    }
  };

  const handleLogout = () => { localStorage.clear(); navigate('/'); };

  useEffect(() => { 
      if (!token) navigate('/'); 
      else {
          fetchTasks();
          fetchUsers();
      }
  }, []);

  const getStatusBadge = (t) => {
    const today = new Date().toISOString().split('T')[0];
    if (t.status === 'Done') return <span style={{background: '#10b981', color:'white', padding:'6px 12px', borderRadius:'20px', fontSize:'12px', fontWeight: 'bold'}}>✅ Done</span>;
    if (t.deadline < today) return <span style={{background: '#ef4444', color:'white', padding:'6px 12px', borderRadius:'20px', fontSize:'12px', fontWeight: 'bold'}}>⚠️ Missing</span>;
    if (t.status === 'In Progress') return <span style={{background: '#3b82f6', color:'white', padding:'6px 12px', borderRadius:'20px', fontSize:'12px', fontWeight: 'bold'}}>⏳ In Progress</span>;
    return <span style={{background: '#9ca3af', color:'white', padding:'6px 12px', borderRadius:'20px', fontSize:'12px', fontWeight: 'bold'}}>📝 To Do</span>;
  };

  const displayedTasks = tasks
    .filter(task => {
        if (userRole === 'admin' && selectedUser !== 'Semua' && selectedUser !== 'All') {
            if (task.owner_id !== selectedUser) return false;
        }
        if (selectedStatus !== 'Semua' && selectedStatus !== 'All') {
            if (task.status !== selectedStatus) return false;
        }
        return true; 
    })
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline));

  const statusOptions = ['Semua', 'To Do', 'In Progress', 'Done'];
  const userOptions = ['Semua', ...usersList.filter(u => u.username).map(u => u.username)];

  return (
    <div style={{ minHeight: '100vh', padding: '40px 20px', background: '#f3f4f6', fontFamily: 'Arial, sans-serif' }}>
      <div style={{ maxWidth: '900px', margin: '0 auto', background: 'white', borderRadius: '16px', padding: '40px', boxShadow: '0 10px 25px rgba(0,0,0,0.05)' }}>
        
        {/* HEADER */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', borderBottom: '2px solid #f3f4f6', paddingBottom: '20px' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '28px', color: '#111827', fontWeight: '800' }}>Task Scheduler</h1>
            <p style={{ margin: '8px 0 0 0', color: '#6b7280' }}>
                Halo, <strong>{username}</strong> 
                <span style={{marginLeft: '10px', background: '#dbeafe', color: '#1e40af', padding: '4px 10px', borderRadius: '6px', fontSize:'11px', fontWeight:'bold', textTransform: 'uppercase'}}>
                    {userRole}
                </span>
            </p>
          </div>
          <button onClick={handleLogout} style={{ border: '1px solid #ef4444', color: '#ef4444', background: 'white', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', transition: '0.2s' }}>Logout</button>
        </div>

        {/* CONTROLS */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px', flexWrap: 'wrap', gap: '15px' }}>
            <button 
                onClick={() => {
                    if(isEditing) handleCancelEdit();
                    else setShowAddForm(!showAddForm);
                }} 
                style={{ background: isEditing ? '#ef4444' : '#3b82f6', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}
            >
                {showAddForm ? (isEditing ? '❌ Batal Edit' : '❌ Tutup Form') : '➕ Tambah Tugas Baru'}
            </button>

            <div style={{ display: 'flex', gap: '15px', alignItems: 'center', zIndex: 50 }}>
                <CustomDropdown label="Status" value={selectedStatus} options={statusOptions} onChange={setSelectedStatus} />
                {userRole === 'admin' && (
                  <CustomDropdown label="User" value={selectedUser} options={userOptions} onChange={setSelectedUser} />
                )}
            </div>
        </div>

        {/* FORM INPUT TUGAS (CREATE & UPDATE) */}
        {showAddForm && (
          <form onSubmit={handleSubmitTask} style={{ background: isEditing ? '#fff7ed' : '#f8fafc', padding: '25px', borderRadius: '12px', marginBottom: '30px', border: isEditing ? '2px solid #f97316' : '1px solid #e2e8f0' }}>
             {isEditing && <div style={{marginBottom:'15px', color:'#f97316', fontWeight:'bold'}}>✏️ Mode Edit Tugas</div>}
             
             <div style={{ marginBottom: '15px' }}>
                <label style={{display:'block', marginBottom:'8px', fontWeight:'bold', color: '#374151'}}>Judul Tugas</label>
                <input type="text" value={newTask} onChange={e => setNewTask(e.target.value)} placeholder="Contoh: Quiz Cloud Computing..." required style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box', fontSize: '14px' }} />
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', marginBottom: '20px' }}>
                <div>
                    <label style={{display:'block', marginBottom:'8px', fontWeight:'bold', color: '#374151'}}>Kategori</label>
                    {userRole === 'admin' ? (
                        <input type="text" value={category} onChange={e => setCategory(e.target.value)} placeholder="Ketik Kategori..." required style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box', background: 'white' }} />
                    ) : (
                        <select value={category} onChange={e => setCategory(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', background:'white' }}>
                            {categories.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                    )}
                </div>
                <div>
                    <label style={{display:'block', marginBottom:'8px', fontWeight:'bold', color: '#374151'}}>Deadline</label>
                    <input type="date" value={deadline} onChange={e => setDeadline(e.target.value)} required style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} />
                </div>
                <div>
                    <label style={{display:'block', marginBottom:'8px', fontWeight:'bold', color: '#374151'}}>Status</label>
                    <select value={status} onChange={e => setStatus(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', background:'white' }}>
                        <option value="To Do">To Do</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Done">Done</option>
                    </select>
                </div>
            </div>
            <button type="submit" style={{ width: '100%', background: isEditing ? '#f97316' : '#10b981', color: 'white', padding: '14px', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '16px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
                {isEditing ? '💾 Update Tugas' : '💾 Simpan Tugas'}
            </button>
          </form>
        )}

        {/* LIST TUGAS */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          {displayedTasks.length === 0 ? 
            <div style={{textAlign:'center', padding:'40px', color:'#9ca3af', background:'#f9fafb', borderRadius:'12px', border:'2px dashed #e5e7eb'}}>
                <p>📭 Tidak ada tugas yang sesuai filter.</p>
            </div> 
          : displayedTasks.map(task => {
            const categoryColor = getCategoryColor(task.category);
            return (
            <div key={task.id} style={{ padding: '20px', borderLeft: `6px solid ${categoryColor}`, borderRadius: '8px', background: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', transition: 'transform 0.2s' }}>
              <div>
                <h3 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: 'bold', color: '#000000' }}>{task.title}</h3>
                <div style={{ display: 'flex', gap: '15px', fontSize: '13px', color: '#6b7280', flexWrap: 'wrap' }}>
                    <span style={{ display:'flex', alignItems:'center', gap:'5px', color: categoryColor, fontWeight: 'bold' }}>
                        {categories.includes(task.category) ? '📚' : '🏷️'} {task.category}
                    </span>
                    <span style={{ display:'flex', alignItems:'center', gap:'5px' }}>📅 {task.deadline}</span>
                    {userRole === 'admin' && (
                        <span style={{ display:'flex', alignItems:'center', gap:'5px', background: '#e0f2fe', color: '#0369a1', padding: '2px 8px', borderRadius: '4px', fontWeight: 'bold', border: '1px solid #bae6fd' }}>
                            👤 {task.owner_id}
                        </span>
                    )}
                </div>
              </div>
              
              {/* TOMBOL AKSI: STATUS BADGE + EDIT + DELETE */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                {getStatusBadge(task)}
                
                {/* [BARU] Tombol Edit (Hanya tampil jika user pemilik atau admin) */}
                {(userRole === 'admin' || task.owner_id === username) && (
                    <button 
                        onClick={() => handleEditClick(task)} 
                        style={{ background: '#eff6ff', border: '1px solid #3b82f6', color: '#3b82f6', padding: '6px 10px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }} 
                        title="Edit Tugas"
                    >
                        ✏️
                    </button>
                )}

                <button onClick={() => handleDeleteTask(task.id)} style={{ background: '#fee2e2', border: '1px solid #ef4444', color: '#ef4444', padding: '6px 10px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }} title="Hapus Tugas">🗑️</button>
              </div>
            </div>
          )})}
        </div>
      </div>
    </div>
  );
}