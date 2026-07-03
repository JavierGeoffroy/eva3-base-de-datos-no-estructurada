# Citas Médicas API — Evaluación N°3 (Unidad 3: Búsqueda avanzada con MongoDB)

API REST construida con **Node.js**, **Express** y **Mongoose** que gestiona **Usuarios** y **Citas Médicas** (relación 1:N), utilizando agregaciones (`$lookup`) para consultar información combinada de ambas colecciones.

## Estructura del proyecto

```
citas-medicas-api/
├── backend/
│   ├── config/
│   │   └── db.js                  # Conexión a MongoDB
│   ├── controllers/
│   │   ├── usuarioController.js
│   │   └── citaMedicaController.js
│   ├── models/
│   │   ├── Usuario.js              # Schema/Modelo de Usuario (actualizado)
│   │   └── CitaMedica.js           # Schema/Modelo de la nueva entidad
│   ├── routes/
│   │   ├── usuarioRoutes.js
│   │   └── citaMedicaRoutes.js
│   ├── utils/
│   │   └── validators.js           # Validación de RUT chileno e ISO-3166
│   ├── server.js
│   ├── package.json
│   └── .env.example
├── frontend/
│   └── citas.html                  # Vista con tabla de citas + datos del usuario
└── README.md
```

## Instalación

```bash
cd backend
npm install
cp .env.example .env
# Editar .env con la URI de tu MongoDB
npm run dev    # o: npm start
```

La aplicación queda disponible en `http://localhost:3000`.

## Modelo de datos

### Usuario (actualizado)

| Campo | Tipo | Obligatorio | Notas |
|---|---|---|---|
| nombre | String | Sí | Nombre completo |
| rut | String | Sí | Se valida formato y dígito verificador chileno |
| correo | String | Sí | Único, se valida formato de correo |
| telefono | String | No | |
| fechaNacimiento | Date | No | Debe ser anterior a la fecha actual |
| nacionalidad | String | Sí | Código ISO-3166 Alpha-2 (ej: CL, AR, PE) |
| genero | String | No | Enum: `M`, `F`, `O` |
| direccion | Object | Sí | `{ comuna, calle, numero, departamentoOficina }` |
| contrasena | String | Sí | Se almacena con hash bcrypt (nunca en texto plano) |
| fechaRegistro | Date | Auto | Se asigna automáticamente al crear el documento |
| activo | Boolean | Auto | Valor por defecto: `true` |

### CitaMedica (nueva entidad, relación 1:N con Usuario)

| Campo | Tipo | Descripción |
|---|---|---|
| usuario | ObjectId (ref Usuario) | Paciente asociado a la cita |
| especialidad | String | Obligatorio |
| medico | String | Obligatorio |
| centroMedico | String | Obligatorio |
| fecha | Date | Obligatorio |
| hora | String | Formato `HH:mm` |
| costo | Number | Obligatorio, ≥ 0 |
| diagnostico | String | Opcional |
| tratamiento | String | Opcional |
| observaciones | String | Opcional |

## Endpoints

### Usuarios

- `POST /api/usuarios` — Crea un usuario.
- `GET /api/usuarios` — Lista todos los usuarios.
- `GET /api/usuarios/:id` — Obtiene un usuario por ID.

**Ejemplo body para `POST /api/usuarios`:**

```json
{
  "nombre": "María Fernanda Soto",
  "rut": "12345678-5",
  "correo": "maria.soto@example.com",
  "telefono": "+56912345678",
  "fechaNacimiento": "1990-05-14",
  "nacionalidad": "CL",
  "genero": "F",
  "direccion": {
    "comuna": "Temuco",
    "calle": "Av. Alemania",
    "numero": "1200",
    "departamentoOficina": "Depto 302"
  },
  "contrasena": "ClaveSegura123"
}
```

### Citas Médicas

- `POST /api/citas` — Registra una cita médica (requiere `usuario` con el `_id` de un usuario existente).
- `GET /api/citas` — Lista todas las citas, incluyendo los datos del usuario (`$lookup`).
- `GET /api/citas/:id` — Obtiene una cita específica junto con los datos del usuario.

**Ejemplo body para `POST /api/citas`:**

```json
{
  "usuario": "665f1c2e2b1d4a0012a3b456",
  "especialidad": "Cardiología",
  "medico": "Dr. Andrés Pino",
  "centroMedico": "Clínica Alemana Temuco",
  "fecha": "2026-07-15",
  "hora": "10:30",
  "costo": 35000,
  "diagnostico": "Control de rutina",
  "tratamiento": "Sin tratamiento adicional",
  "observaciones": "Paciente en buen estado general"
}
```

### Vista HTML

- `GET /` — Muestra una tabla con todas las citas médicas registradas, incluyendo el nombre y RUT del paciente asociado.

## Notas técnicas

- La contraseña del usuario se hashea automáticamente con **bcrypt** mediante un middleware `pre('save')` y nunca se expone en las respuestas JSON.
- El RUT chileno se valida con el algoritmo de dígito verificador (módulo 11).
- La nacionalidad se valida contra la lista oficial de códigos **ISO 3166-1 Alpha-2**.
- La relación entre `CitaMedica` y `Usuario` se implementa mediante una referencia (`ObjectId` + `ref`), y se resuelve en las consultas `GET` mediante la agregación `$lookup`.
