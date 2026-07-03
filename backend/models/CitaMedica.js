const mongoose = require('mongoose');

const citaMedicaSchema = new mongoose.Schema({
  usuario: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
    required: [true, 'La cita médica debe estar asociada a un usuario']
  },
  especialidad: {
    type: String,
    required: [true, 'La especialidad es obligatoria'],
    trim: true
  },
  medico: {
    type: String,
    required: [true, 'El nombre del médico es obligatorio'],
    trim: true
  },
  centroMedico: {
    type: String,
    required: [true, 'El centro médico es obligatorio'],
    trim: true
  },
  fecha: {
    type: Date,
    required: [true, 'La fecha de la cita es obligatoria']
  },
  hora: {
    type: String,
    required: [true, 'La hora de la cita es obligatoria'],
    match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'La hora debe tener el formato HH:mm (ej: 14:30).']
  },
  costo: {
    type: Number,
    required: [true, 'El costo de la cita es obligatorio'],
    min: [0, 'El costo no puede ser negativo']
  },
  diagnostico: {
    type: String,
    trim: true,
    default: ''
  },
  tratamiento: {
    type: String,
    trim: true,
    default: ''
  },
  observaciones: {
    type: String,
    trim: true,
    default: ''
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('CitaMedica', citaMedicaSchema, 'citas_medicas');
