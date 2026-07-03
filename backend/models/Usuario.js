const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const { validarRUT, validarCorreo, validarISO3166 } = require('../utils/validators');

const SALT_ROUNDS = 10;

const direccionSchema = new mongoose.Schema(
  {
    comuna: { type: String, required: true, trim: true },
    calle: { type: String, required: true, trim: true },
    numero: { type: String, required: true, trim: true },
    departamentoOficina: { type: String, trim: true, default: '' }
  },
  { _id: false }
);

const usuarioSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: [true, 'El nombre completo es obligatorio'],
    trim: true
  },
  rut: {
    type: String,
    required: [true, 'El RUT es obligatorio'],
    unique: true,
    trim: true,
    validate: {
      validator: validarRUT,
      message: (props) => `${props.value} no es un RUT chileno válido (dígito verificador incorrecto).`
    }
  },
  correo: {
    type: String,
    required: [true, 'El correo electrónico es obligatorio'],
    unique: true,
    trim: true,
    lowercase: true,
    validate: {
      validator: validarCorreo,
      message: (props) => `${props.value} no es un correo electrónico válido.`
    }
  },
  telefono: {
    type: String,
    trim: true
  },
  fechaNacimiento: {
    type: Date,
    validate: {
      validator: function (valor) {
        if (!valor) return true;
        return valor instanceof Date && !isNaN(valor) && valor < new Date();
      },
      message: 'La fecha de nacimiento debe ser una fecha válida y anterior a la fecha actual.'
    }
  },
  nacionalidad: {
    type: String,
    required: [true, 'La nacionalidad es obligatoria'],
    uppercase: true,
    trim: true,
    validate: {
      validator: validarISO3166,
      message: (props) => `${props.value} no es un código ISO-3166 Alpha-2 válido (ej: CL, AR, PE).`
    }
  },
  genero: {
    type: String,
    enum: {
      values: ['M', 'F', 'O'],
      message: 'El género debe ser uno de los siguientes valores: M, F u O.'
    }
  },
  direccion: {
    type: direccionSchema,
    required: [true, 'La dirección es obligatoria']
  },
  contrasena: {
    type: String,
    required: [true, 'La contraseña es obligatoria'],
    minlength: [8, 'La contraseña debe tener al menos 8 caracteres']
  },
  fechaRegistro: {
    type: Date,
    default: Date.now,
    immutable: true
  },
  activo: {
    type: Boolean,
    default: true
  }
});

// Hashea la contraseña automáticamente antes de guardar, solo si fue modificada
usuarioSchema.pre('save', async function (next) {
  if (!this.isModified('contrasena')) return next();
  try {
    const salt = await bcrypt.genSalt(SALT_ROUNDS);
    this.contrasena = await bcrypt.hash(this.contrasena, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Método auxiliar para comparar contraseñas en texto plano contra el hash
usuarioSchema.methods.compararContrasena = function (contrasenaPlano) {
  return bcrypt.compare(contrasenaPlano, this.contrasena);
};

// Nunca exponer la contraseña al convertir a JSON
usuarioSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.contrasena;
    return ret;
  }
});

module.exports = mongoose.model('Usuario', usuarioSchema, 'usuarios');
