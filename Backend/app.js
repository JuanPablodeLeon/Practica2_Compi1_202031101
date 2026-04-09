const express = require('express');
const path    = require('path');
const fs      = require('fs');
const cors    = require('cors');
 
const app  = express();
const PORT = process.env.PORT || 4000;
 

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true })); 
 

let parser;
try {
    parser = require('./Analizador');
    console.log('Analizador.js cargado correctamente.');
} catch (e) {
    console.warn('Analizador.js no encontrado. Ejecuta: jison Analizador.jison');
}
 
const { Ll1 }        = require('./ll1/LL1');
const RecorridoArbol = require('./interprete/RecorridoArbol');
 
const PERSISTENCIA = path.join(__dirname, 'Persistencia');
if (!fs.existsSync(PERSISTENCIA)) fs.mkdirSync(PERSISTENCIA, { recursive: true });

app.post('/verificar', (req, res) => {
    const { contenido, nombre } = req.body;
 
    if (!contenido) {
        return res.status(400).json({ exito: false, errores: [{ mensaje: 'Contenido vacío' }] });
    }
    if (!parser) {
        return res.status(500).json({
            exito: false,
            errores: [{ tipo: 'ERROR', mensaje: 'Parser no compilado. Ejecuta: npx jison Analizador.jison -o Analizador.js', linea: 0, columna: 0 }]
        });
    }
 
    if (typeof parser.resetear === 'function') parser.resetear();
 
    try {
        parser.parse(contenido);
        const errores = parser.getErrores ? parser.getErrores() : [];
 
        if (errores.length > 0) {
            return res.json({ exito: false, errores });
        }
 
        const nombreLimpio  = (nombre || 'gramatica').replace(/[^a-zA-Z0-9_\-]/g, '_');
        const rutaArchivoFinal = path.join(PERSISTENCIA, nombreLimpio + '.wison');

        const archivosTemp = fs.readdirSync(PERSISTENCIA)
            .filter(f => f.startsWith('gramatica_') && f.endsWith('.wison'))
            .sort();
 
        if (archivosTemp.length > 0) {
            const ultimo = path.join(PERSISTENCIA, archivosTemp[archivosTemp.length - 1]);
            if (ultimo !== rutaArchivoFinal) {
                fs.renameSync(ultimo, rutaArchivoFinal);
            }
        }
 
        return res.json({ exito: true, errores: [], rutaArchivo: nombreLimpio + '.wison' });
 
    } catch (e) {
        const errores = parser.getErrores ? parser.getErrores() : [];
        if (errores.length === 0) {
            errores.push({ tipo: 'SINTACTICO', mensaje: e.message, linea: 0, columna: 0 });
        }
        return res.json({ exito: false, errores });
    }
});


const distPath = path.join(__dirname, 'public', 'browser');
app.use(express.static(distPath));
 

app.get('/{*any}', (req, res) => {
    const indexPath = path.join(distPath, 'index.html');
    res.sendFile(indexPath, (err) => {
        if (err) {
            console.error('index.html no encontrado en:', indexPath);
            res.status(500).send('Error: index.html no encontrado. Ejecuta ng build primero.');
        }
    });
});
 

function tokenizarCadena(cadena, terminales) {
    if (!cadena) return [];
    return cadena.trim().split(/\s+/).map(p => p);
}
 
app.listen(PORT, () => {
    console.log(`\n🚀 Servidor corriendo en: http://localhost:${PORT}`);
    console.log(`   Frontend Angular: http://localhost:${PORT}/`);
    console.log(`   API disponible:   http://localhost:${PORT}/verificar\n`);
});