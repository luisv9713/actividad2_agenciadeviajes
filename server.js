const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const app = express();
const PORT = 3001;

app.use(helmet());
app.use(cors());
app.use(express.json());

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, 
    max: 100,
    message: "Demasiadas peticiones."
});
app.use(limiter);

// Base de datos
const db = new sqlite3.Database('./database.sqlite');

db.serialize(() => {
    // Columna 'status' con valor por defecto 'Pendiente'
    db.run(`CREATE TABLE IF NOT EXISTS reservations (id INTEGER PRIMARY KEY AUTOINCREMENT, client_name TEXT, package_name TEXT, status TEXT DEFAULT 'Pendiente')`);
});

// Datos estáticos del catálogo
const packages = [
    { id: 1, title: 'Escapada a Cancún', price: '$850 USD', duration: '5 Días / 4 Noches', description: 'Playas de arena blanca y resort todo incluido.' },
    { id: 2, title: 'Aventura en la Patagonia', price: '$1200 USD', duration: '7 Días / 6 Noches', description: 'Glaciares majestuosos y rutas de senderismo únicas.' },
    { id: 3, title: 'Tour Histórico por Roma', price: '$1500 USD', duration: '6 Días / 5 Noches', description: 'Recorre el Coliseo y el Vaticano con guías certificados.' }
];

app.get('/api/packages', (req, res) => {
    res.json(packages);
});

app.get('/api/reservations', (req, res) => {
    db.all("SELECT * FROM reservations", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });
    });
});

// Crear nueva solicitud de reserva
app.post('/api/reservations', (req, res) => {
    const { client_name, package_name } = req.body;
    // Se inserta automáticamente con el estatus 'Pendiente'
    db.run("INSERT INTO reservations (client_name, package_name) VALUES (?, ?)", [client_name, package_name], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.lastID, client_name, package_name, status: 'Pendiente' });
    });
});

// Actualizar estado de la reserva
app.put('/api/reservations/:id', (req, res) => {
    const { status } = req.body;
    db.run("UPDATE reservations SET status = ? WHERE id = ?", [status, req.params.id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Reserva actualizada exitosamente" });
    });
});

app.listen(PORT, () => console.log(`Servidor en http://localhost:${PORT}`));
module.exports = app;