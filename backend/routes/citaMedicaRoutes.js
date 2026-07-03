const express = require('express');
const router = express.Router();
const {
  crearCita,
  obtenerCitas,
  obtenerCitaPorId
} = require('../controllers/citaMedicaController');

router.post('/', crearCita);
router.get('/', obtenerCitas);
router.get('/:id', obtenerCitaPorId);

module.exports = router;
