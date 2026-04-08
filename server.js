const express = require('express');
const cors = require('cors');
const db = require('./db');
const app = express();

app.use(express.json());
app.use(cors());
app.use(express.static('public')); // Sirve el index.html desde la carpeta /public

// --- LOGIN ---
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    const sql = 'SELECT u.*, r.nombre_rol FROM usuarios u JOIN roles r ON u.id_rol = r.id_rol WHERE u.email = ? AND u.password = ?';
    db.query(sql, [email, password], (err, result) => {
        if (err) return res.status(500).send(err);
        if (result.length > 0) res.json({ user: result[0] });
        else res.status(401).json({ message: "Error de credenciales" });
    });
});

// --- INVENTARIO (Admin) ---
app.get('/api/inventario', (req, res) => {
    db.query('SELECT * FROM insumos', (err, results) => {
        if (err) return res.status(500).send(err);
        res.json(results);
    });
});

// --- ENVIAR SOLICITUD (Residente) ---
app.post('/api/reservas', (req, res) => {
    const { id_usuario, fecha, detalle } = req.body;
    const sqlCheck = 'SELECT * FROM reservas WHERE fecha_reserva = ? AND estado != "Rechazada"';

    db.query(sqlCheck, [fecha], (err, results) => {
        if (err) return res.status(500).send(err);
        if (results.length > 0) {
            return res.status(400).json({ message: "Esta fecha ya está reservada o tiene una solicitud pendiente." });
        }
        const sqlInsert = 'INSERT INTO reservas (id_usuario, id_insumo, fecha_reserva, cantidad_reservada, estado) VALUES (?, 1, ?, ?, "Pendiente")';
        db.query(sqlInsert, [id_usuario, fecha, detalle], (err) => {
            if (err) return res.status(500).send(err);
            res.json({ message: "Solicitud enviada con éxito" });
        });
    });
});

// --- GESTIÓN DE SOLICITUDES (Admin) ---
app.get('/api/solicitudes', (req, res) => {
    const sql = 'SELECT r.*, u.nombre_completo FROM reservas r JOIN usuarios u ON r.id_usuario = u.id_usuario WHERE r.estado = "Pendiente"';
    db.query(sql, (err, results) => {
        if (err) return res.status(500).send(err);
        res.json(results);
    });
});

app.post('/api/aprobar', (req, res) => {
    const { id } = req.body;
    db.query('UPDATE reservas SET estado = "Aprobada" WHERE id_reserva = ?', [id], (err) => {
        if (err) return res.status(500).send(err);
        res.json({ message: "Reserva Aprobada" });
    });
});

app.post('/api/rechazar', (req, res) => {
    const { id } = req.body;
    db.query('UPDATE reservas SET estado = "Rechazada" WHERE id_reserva = ?', [id], (err) => {
        if (err) return res.status(500).send(err);
        res.json({ message: "Reserva Rechazada" });
    });
});

// --- HISTORIAL (Residente) ---
app.get('/api/mis-reservas/:id', (req, res) => {
    db.query('SELECT * FROM reservas WHERE id_usuario = ? ORDER BY id_reserva DESC', [req.params.id], (err, results) => {
        if (err) return res.status(500).send(err);
        res.json(results);
    });
});

// --- RUTA PARA CREAR NUEVO USUARIO RESIDENTE (CORREGIDA) ---
app.post('/api/crear-usuario', (req, res) => {
    const { nombre, email, password } = req.body;

    if (!nombre || !email || !password) {
        return res.status(400).json({ message: "Todos los campos son obligatorios." });
    }

    const checkSql = 'SELECT * FROM usuarios WHERE email = ?';
    db.query(checkSql, [email], (err, results) => {
        if (err) return res.status(500).json({ message: "Error al verificar correo." });
        if (results.length > 0) {
            return res.status(400).json({ message: "❌ El correo ya está registrado." });
        }

        const insertSql = 'INSERT INTO usuarios (nombre_completo, email, password, id_rol) VALUES (?, ?, ?, 2)';
        db.query(insertSql, [nombre, email, password], (err) => {
            if (err) return res.status(500).json({ message: "Error al insertar usuario." });
            res.json({ message: "Usuario creado con éxito (Rol: Residente)." });
        });
    });
});

app.listen(3000, () => console.log("🚀 Servidor corriendo en http://localhost:3000"));