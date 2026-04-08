const mysql = require('mysql');

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '', // Por defecto en XAMPP es vacío
    database: 'vivimostodos'
});

db.connect((err) => {
    if (err) {
        console.error('Error conectando a la DB:', err);
        return;
    }
    console.log('✅ Base de datos Vivimostodos conectada');
});

module.exports = db;