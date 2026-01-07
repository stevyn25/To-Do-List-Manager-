const User = require('../models/user');
const bcrypt = require('bcryptjs'); // Pastikan pakai bcryptjs agar kompatibel antar OS
const jwt = require('jsonwebtoken');

// ==========================================
// 1. LOGIKA REGISTER (DAFTAR AKUN BARU)
// ==========================================
exports.register = async (req, res) => {
    try {
        // Menangkap username, email, password, role dari Body
        const { username, email, password, role } = req.body;

        console.log("📝 Register Request:", { username, email, role }); // Debug Log

        // [TAMBAHAN] Validasi Input Dasar
        if (!email || !password || !username) {
            return res.status(400).json({ message: "Username, Email, dan Password wajib diisi!" });
        }

        // [PERBAIKAN] Bersihkan spasi (Trim) agar data rapi
        const cleanEmail = email.trim();
        const cleanUsername = username.trim();

        // 1. Cek apakah email sudah ada
        const existingUser = await User.findOne({ where: { email: cleanEmail } });
        if (existingUser) {
            return res.status(400).json({ message: "Email sudah terdaftar!" });
        }

        // 2. Enkripsi password
        const hashedPassword = await bcrypt.hash(password, 10);

        // 3. Simpan ke Database
        const newUser = await User.create({
            username: cleanUsername, // Simpan username yang sudah bersih
            email: cleanEmail,
            password: hashedPassword,
            role: role || 'user'
        });

        console.log("✅ User Berhasil Dibuat:", newUser.email); // Debug Log

        res.status(201).json({ message: "User berhasil dibuat!", userId: newUser.id });
    } catch (error) {
        console.error("❌ Register Error:", error);
        res.status(500).json({ error: error.message });
    }
};

// ==========================================
// 2. LOGIKA LOGIN (MASUK APLIKASI)
// ==========================================
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        console.log("👉 Mencoba login untuk:", email); // DEBUG LOG

        // 1. Cari user (Gunakan trim untuk membuang spasi tidak sengaja)
        // [PERBAIKAN] Pastikan email tidak null sebelum di-trim
        if (!email) return res.status(400).json({ message: "Email wajib diisi" });
        
        const user = await User.findOne({ where: { email: email.trim() } });
        
        if (!user) {
            console.log("❌ User tidak ditemukan di database"); // DEBUG LOG
            return res.status(404).json({ message: "Email tidak terdaftar" });
        }

        // 2. Cek password (Bandingkan input vs Hash di DB)
        const isMatch = await bcrypt.compare(password, user.password);
        
        if (!isMatch) {
            console.log("❌ Password salah. Input:", password, "Hash DB:", user.password); // DEBUG LOG
            return res.status(401).json({ message: "Password salah" });
        }
            
        // 3. Buat Token
        // Gunakan fallback 'rahasia_super...' jika process.env tidak terbaca
        const secretKey = process.env.JWT_SECRET || 'rahasia_super_negara_api';
        
        const token = jwt.sign(
            { 
                userId: user.id, 
                role: user.role,
                username: user.username // [TAMBAHAN] Masukkan username ke token agar lebih lengkap
            }, 
            secretKey,
            { expiresIn: '1h' }
        );

        console.log("✅ Login Sukses & Token Terbuat"); // DEBUG LOG

        // [PENTING] Struktur respon harus sesuai dengan yang dibaca Frontend (login.jsx)
        // Frontend membaca: res.data.user.id & res.data.user.role
        res.json({ 
            message: "Login sukses", 
            token: token,
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                role: user.role 
            }
        });

    } catch (error) {
        console.error("❌ Login Server Error:", error);
        res.status(500).json({ error: error.message });
    }
};

// ==========================================
// 3. [BARU] GET ALL USERS (UNTUK DROPDOWN ADMIN)
// ==========================================
// Endpoint ini dibutuhkan oleh Dashboard Admin untuk mengisi dropdown "Filter User"
exports.getAllUsers = async (req, res) => {
    try {
        // Ambil semua user tapi HANYA kolom username dan role saja (agar ringan)
        const users = await User.findAll({
            attributes: ['username', 'role'] 
        });
        res.json(users);
    } catch (err) {
        console.error("❌ Gagal ambil data users:", err);
        res.status(500).json({ message: err.message });
    }
};