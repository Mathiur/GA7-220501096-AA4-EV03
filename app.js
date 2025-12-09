// server.js

// Importación de módulos: La "Mochila Mágica" del servidor
const express = require('express');
const mongoose = require('mongoose');

// Importamos el Modelo de Usuario que creamos
const User = require('./models/user');
const Producto = require('./models/producto');

// 1. Inicialización del Servidor y Puerto
const app = express();
const PORT = 10000;

// 2. Middleware: Herramientas para procesar peticiones
// Permite al servidor entender datos JSON (lo que enviará el cliente)
app.use(express.json());

// 3. Conexión a la Base de Datos (BD)
const DB_URI = 'mongodb+srv://mateopinzon19_db_user:T2eD1DHxnuGJKjgU@clustersena.nlzqufn.mongodb.net/?appName=ClusterSENA';

mongoose.connect(DB_URI)
    .then(() => {
        console.log('✅ Conexión a MongoDB exitosa!');
    })
    .catch(err => {
        console.error('❌ Error de conexión a MongoDB:', err.message);
    });


/* ************************************************************
   4. DEFINICIÓN DE RUTAS (Endpoints)
************************************************************ */

// Ruta por defecto (para verificar que el servidor esté funcionando)
app.get('/', (req, res) => {
    res.send('Servicio de Autenticación Activo');
});

// --- RUTA DE REGISTRO ---
// URL: /register (Método POST)
app.post('/register', async (req, res) => {
    // 1. Obtener datos del cuerpo de la petición (POST)
    const { usuario, password } = req.body;

    // 2. Validación simple de datos
    if (!usuario || !password) {
        // Devolvemos un código de error 400 (Bad Request)
        return res.status(400).json({
            error: "Faltan datos. El usuario y la contraseña son obligatorios."
        });
    }

    try {
        // 3. Crear una nueva instancia del usuario (documento)
        const newUser = new User({ usuario, password });

        // 4. Guardar el usuario en la BD
        await newUser.save();

        // 5. Respuesta de éxito
        res.status(201).json({
            mensaje: "Usuario registrado satisfactoriamente",
            usuario: newUser.usuario
        });

    } catch (error) {
        // Manejo de errores (p. ej., si el usuario ya existe por 'unique: true')
        if (error.code === 11000) { // Código 11000 es de clave duplicada
            return res.status(409).json({ error: "El usuario ya existe." });
        }
        res.status(500).json({ error: "Error interno del servidor durante el registro." });
    }
});


// --- RUTA DE INICIO DE SESIÓN ---
// URL: /login (Método POST)
app.post('/login', async (req, res) => {
    // 1. Obtener datos
    const { usuario, password } = req.body;

    // 2. Validación simple de datos
    if (!usuario || !password) {
        return res.status(400).json({
            error: "Debe proporcionar usuario y contraseña."
        });
    }

    try {
        // 3. Buscar el usuario en la BD por el nombre de usuario
        const user = await User.findOne({ usuario: usuario });

        // 4. Verificar si el usuario existe
        if (!user) {
            return res.status(401).json({
                error: "Error en la autenticación",
                detalle: "Usuario no encontrado."
            });
        }

        // 5. Comparar la contraseña (¡ADVERTENCIA DE SEGURIDAD!)
        // En una aplicación real, usarías una librería como bcrypt para comparar contraseñas cifradas.
        // Aquí hacemos una comparación simple por fines educativos.
        if (user.password === password) {
            // Autenticación correcta
            res.status(200).json({
                mensaje: "Autenticación satisfactoria",
                usuario: user.usuario
            });
        } else {
            // Contraseña incorrecta
            res.status(401).json({
                error: "Error en la autenticación",
                detalle: "Contraseña incorrecta."
            });
        }

    } catch (error) {
        res.status(500).json({ error: "Error interno del servidor durante el login." });
    }
});

/* ************************************************************
   5. DEFINICIÓN DE RUTAS PARA PRODUCTOS (CRUD)
************************************************************ */

// RUTA POST: Crear un nuevo producto
app.post('/api/productos', async (req, res) => {
    try {
        const nuevoProducto = new Producto(req.body);
        await nuevoProducto.save();
        res.status(201).json(nuevoProducto);
    } catch (error) {
        res.status(400).json({ mensaje: 'Error al crear el producto', detalle: error.message });
    }
});

// RUTA GET: Obtener todos los productos
app.get('/api/productos', async (req, res) => {
    try {
        const productos = await Producto.find();
        res.status(200).json(productos);
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al obtener productos', detalle: error.message });
    }
});

// RUTA GET: Obtener un producto por ID
app.get('/api/productos/:id', async (req, res) => {
    try {
        const producto = await Producto.findById(req.params.id);
        if (!producto) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' });
        }
        res.status(200).json(producto);
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al buscar el producto', detalle: error.message });
    }
});

// RUTA PUT: Actualizar un producto por ID
app.put('/api/productos/:id', async (req, res) => {
    try {
        const productoActualizado = await Producto.findByIdAndUpdate(
            req.params.id, 
            req.body, 
            { new: true, runValidators: true } // 'new: true' devuelve el doc actualizado
        );
        if (!productoActualizado) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' });
        }
        res.status(200).json(productoActualizado);
    } catch (error) {
        res.status(400).json({ mensaje: 'Error al actualizar', detalle: error.message });
    }
});

// RUTA DELETE: Eliminar un producto por ID
app.delete('/api/productos/:id', async (req, res) => {
    try {
        const productoEliminado = await Producto.findByIdAndDelete(req.params.id);
        if (!productoEliminado) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' });
        }
        res.status(200).json({ mensaje: 'Producto eliminado satisfactoriamente' });
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al eliminar el producto', detalle: error.message });
    }
});
// 5. Configurar el Servidor para escuchar
// Inicia el servidor en el puerto 10000
app.listen(PORT, () => {
    console.log(`📡 Servidor escuchando en http://localhost:${PORT}`);
});