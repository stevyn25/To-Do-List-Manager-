const Task = require('../models/Task'); // Pastikan path sesuai

// 1. READ TASKS (DENGAN SORTING DEADLINE)
exports.getAllTasks = async (req, res) => {
    try {
        const { role, username } = req.user; 
        let tasks;

        // [BARU] Opsi Pengurutan: Deadline Terdekat (ASC) -> Paling Atas
        // ASC = Ascending (Kecil ke Besar / Tanggal Lama ke Baru)
        const sortOption = [['deadline', 'ASC']];

        // ADMIN: Melihat SEMUA tugas
        if (role === 'admin') {
            tasks = await Task.findAll({
                order: sortOption // Terapkan sorting
            });
        } 
        // USER: Melihat tugas MILIK SENDIRI
        else {
            tasks = await Task.findAll({ 
                where: { owner_id: username },
                order: sortOption // Terapkan sorting
            });
        }

        res.json(tasks);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// 2. CREATE TASK
exports.createTask = async (req, res) => {
    try {
        const { title, category, deadline, status } = req.body;
        const { username } = req.user; 

        if (!title || !deadline) {
            return res.status(400).json({ message: "Judul dan Deadline wajib diisi" });
        }

        const newTask = await Task.create({
            title,
            category,
            deadline,
            status: status || 'To Do',
            owner_id: username 
        });

        res.status(201).json(newTask);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// 3. UPDATE TASK
exports.updateTask = async (req, res) => {
    try {
        const { id } = req.params;
        const { role, username } = req.user; 
        
        const task = await Task.findByPk(id);
        if (!task) return res.status(404).json({ message: "Tugas tidak ditemukan" });

        // Cek kepemilikan
        if (role !== 'admin' && task.owner_id !== username) {
            return res.status(403).json({ message: "Anda tidak memiliki izin untuk mengedit tugas ini" });
        }

        await task.update(req.body);
        res.json({ message: "Tugas berhasil diperbarui", task });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// 4. DELETE TASK
exports.deleteTask = async (req, res) => {
    try {
        const { id } = req.params;
        const { role, username } = req.user;

        const task = await Task.findByPk(id);
        if (!task) return res.status(404).json({ message: "Tugas tidak ditemukan" });

        // Cek kepemilikan untuk hapus
        if (role !== 'admin' && task.owner_id !== username) {
            return res.status(403).json({ message: "Anda tidak memiliki izin untuk menghapus tugas ini" });
        }

        await task.destroy();
        res.json({ message: "Tugas berhasil dihapus" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};