const mongoose = require('mongoose');
const CitaMedica = require('../models/CitaMedica');

// POST /api/citas
const crearCita = async (req, res) => {
  try {
    const { usuario } = req.body;

    if (!usuario || !mongoose.Types.ObjectId.isValid(usuario)) {
      return res.status(400).json({ mensaje: 'Debe indicar un ID de usuario válido' });
    }

    const cita = new CitaMedica(req.body);
    await cita.save();

    res.status(201).json({
      mensaje: 'Cita médica registrada correctamente',
      cita
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const errores = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ mensaje: 'Error de validación', errores });
    }
    res.status(500).json({ mensaje: 'Error al registrar la cita médica', error: error.message });
  }
};

// GET /api/citas
// Utiliza $lookup para traer los datos del usuario junto con los de la cita médica
const obtenerCitas = async (req, res) => {
  try {
    const citas = await CitaMedica.aggregate([
      {
        $lookup: {
          from: 'usuarios',
          localField: 'usuario',
          foreignField: '_id',
          as: 'usuarioInfo'
        }
      },
      {
        $unwind: {
          path: '$usuarioInfo',
          preserveNullAndEmptyArrays: true
        }
      },
      {
        $project: {
          especialidad: 1,
          medico: 1,
          centroMedico: 1,
          fecha: 1,
          hora: 1,
          costo: 1,
          diagnostico: 1,
          tratamiento: 1,
          observaciones: 1,
          createdAt: 1,
          'usuarioInfo._id': 1,
          'usuarioInfo.nombre': 1,
          'usuarioInfo.rut': 1,
          'usuarioInfo.correo': 1
        }
      },
      { $sort: { fecha: -1 } }
    ]);

    res.status(200).json(citas);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener las citas médicas', error: error.message });
  }
};

// GET /api/citas/:id
const obtenerCitaPorId = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ mensaje: 'ID de cita inválido' });
    }

    const citas = await CitaMedica.aggregate([
      { $match: { _id: new mongoose.Types.ObjectId(id) } },
      {
        $lookup: {
          from: 'usuarios',
          localField: 'usuario',
          foreignField: '_id',
          as: 'usuarioInfo'
        }
      },
      { $unwind: { path: '$usuarioInfo', preserveNullAndEmptyArrays: true } }
    ]);

    if (!citas.length) {
      return res.status(404).json({ mensaje: 'Cita médica no encontrada' });
    }

    res.status(200).json(citas[0]);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener la cita médica', error: error.message });
  }
};

module.exports = { crearCita, obtenerCitas, obtenerCitaPorId };
