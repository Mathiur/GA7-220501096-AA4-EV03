// models/User.js

const mongoose = require('mongoose');

// 1. Definimos el Esquema (la estructura de un documento de Usuario)
const userSchema = new mongoose.Schema({
    // Campo para el nombre de usuario o correo electrónico
    usuario: {
        type: String,
        required: true, // Este campo es obligatorio
        unique: true,   // El valor debe ser único (no puede haber 2 usuarios iguales)
        trim: true      // Quita espacios en blanco innecesarios
    },
    // Campo para la contraseña
    password: {
        type: String,
        required: true
    }
    // Opcional: podrías agregar campos como fechaCreacion, rol, etc.
});

// 2. Exportamos el Modelo 'User'
// 'User' es el nombre del modelo que usaremos en nuestro servidor.
module.exports = mongoose.model('User', userSchema);