const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();

// --- MIDDLEWARES ---
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- CONFIGURACIÓN DE CLEVER CLOUD ---
const dbConfig = {
    host: 'b0yueskkopymaaqmyp49-mysql.services.clever-cloud.com',
    user: 'umkrowd8bgvifqjw',
    password: '3DwS2xe9bsmwwtgPhCJz',
    database: 'b0yueskkopymaaqmyp49',
    port: 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 10000
};

// Creamos el Pool de conexiones
const db = mysql.createPool(dbConfig);

// Verificar conexión con la base de datos
db.getConnection((err, connection) => {
    if (err) {
        console.error('❌ Error conectando a Clever Cloud:', err.message);
        return;
    }
    console.log('✅ Conexión exitosa a la base de datos en la nube');
    connection.release();
});

// --- RUTAS ---

// Ruta de diagnóstico para Render
app.get('/', (req, res) => {
    res.send('🚀 Exotic Vault API está en línea y funcionando.');
});

// 1. LOGIN (Con filtros de limpieza de datos)
app.post('/login', (req, res) => {
    const { correo, password } = req.body;

    if (!correo || !password) {
        return res.status(400).json({ auth: false, message: "Datos incompletos" });
    }

    const query = 'SELECT * FROM usuarios WHERE LOWER(TRIM(correo)) = LOWER(TRIM(?)) AND password = ?';
    
    db.query(query, [correo, password], (err, results) => {
        if (err) {
            console.error("Error SQL:", err);
            return res.status(500).json({ auth: false, error: "Error en el servidor" });
        }
        
        if (results.length > 0) {
            res.json({ 
                auth: true, 
                user: {
                    id: results[0].id,
                    nombre: results[0].nombre,
                    rol: results[0].rol
                } 
            });
        } else {
            res.json({ auth: false, message: "Correo o contraseña incorrectos" });
        }
    });
});

// 2. OBTENER INVENTARIO
app.get('/autos', (req, res) => {
    db.query('SELECT * FROM autos', (err, result) => {
        if (err) return res.status(500).json(err);
        res.json(result);
    });
});

// 3. AGREGAR AUTO (ADMIN)
app.post('/admin/nuevo-auto', (req, res) => {
    const { marca, modelo, precio, stock, imagen_url } = req.body;
    const query = 'INSERT INTO autos (marca, modelo, precio, stock, imagen_url) VALUES (?, ?, ?, ?, ?)';

    db.query(query, [marca, modelo, precio, stock, imagen_url], (err) => {
        if (err) return res.status(500).json({ error: "No se pudo guardar el auto" });
        res.json({ message: "Auto registrado exitosamente" });
    });
});

// --- LANZAMIENTO ---
// Render usa la variable de entorno PORT, si no existe usa el 3000
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`\n******************************************`);
    console.log(`🚀 SERVIDOR DESPLEGADO EXITOSAMENTE`);
    console.log(`📡 Puerto: ${PORT}`);
    console.log(`******************************************\n`);
});