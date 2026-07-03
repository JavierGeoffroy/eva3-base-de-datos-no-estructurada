require('dotenv').config();
const express = require('express');
const path = require('path');
const conectarDB = require('./config/db');

const usuarioRoutes = require('./routes/usuarioRoutes');
const citaMedicaRoutes = require('./routes/citaMedicaRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Conexión a la base de datos
conectarDB();

// Carpeta del frontend (un nivel arriba de /backend)
const FRONTEND_DIR = path.join(__dirname, '..', 'frontend');

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(FRONTEND_DIR));

// Rutas API
app.use('/api/usuarios', usuarioRoutes);
app.use('/api/citas', citaMedicaRoutes);

// Vista principal (tabla de citas médicas)
app.get('/', (req, res) => {
  res.sendFile(path.join(FRONTEND_DIR, 'citas.html'));
});

app.use((req, res) => {
  res.status(404).json({ mensaje: 'Ruta no encontrada' });
});

app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});
