const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Task = sequelize.define('Task', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    title: {
        type: DataTypes.STRING,
        allowNull: false
    },
    // [KEMBALI KE ENUM] Membatasi input hanya 6 mata kuliah ini
    category: {
        type: DataTypes.ENUM(
            'Cloud Computing', 
            'Rekayasa Penyiaran Digital', 
            'SDR', 
            'Siskomsel', 
            'Literasi Manusia', 
            'Seminar Proposal'
        ),
        defaultValue: 'Cloud Computing'
    },
    deadline: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    // [PERBAIKAN STATUS] Menambahkan 'In Progress' dan 'Done'
    status: {
        type: DataTypes.ENUM('To Do', 'In Progress', 'Done'), 
        defaultValue: 'To Do'
    },
    // [PERBAIKAN OWNER] Menggunakan String untuk menyimpan Username
    owner_id: {
        type: DataTypes.STRING,
        allowNull: false
    }
}, {
    tableName: 'tasks',
    timestamps: true
});

module.exports = Task;