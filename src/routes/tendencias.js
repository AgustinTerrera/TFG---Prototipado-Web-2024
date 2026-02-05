const express = require('express');
const router = express.Router();
const { estaAutenticado } = require('../lib/autenticar');
const pool = require('../database');


// Ruta para obtener las tendencias
router.get('/', estaAutenticado, async (req, res) => {
    try {
        // Consulta para obtener el total de publicaciones
        const totalPublicacionesResult = await pool.query(`
            SELECT COUNT(*) AS totalPublicaciones FROM publicacion;
        `);
        const totalPublicaciones = totalPublicacionesResult[0].totalPublicaciones;
        // Consulta para obtener las marcas con más fallos
        const marcas = await pool.query(`
            SELECT marca, COUNT(*) AS totalPublicaciones
            FROM publicacion
            GROUP BY marca
            ORDER BY totalPublicaciones DESC
            LIMIT 10;
        `);

        // Consulta para obtener los modelos con más fallos
        const modelos = await pool.query(`
            SELECT modelo, COUNT(*) AS totalPublicaciones
            FROM publicacion
            GROUP BY modelo
            ORDER BY totalPublicaciones DESC
            LIMIT 10;
        `);

        // Consulta para obtener los tipos de fallos más comunes
        const fallos = await pool.query(`
            SELECT tipoFallo, COUNT(*) AS totalPublicaciones
            FROM publicacion
            GROUP BY tipoFallo
            ORDER BY totalPublicaciones DESC
            LIMIT 10;
        `);

        // Pasa los datos a la vista
        res.render('Tendencias/Tendencias', {
            marcas: marcas,
            modelos: modelos,
            fallos: fallos,
            totalPublicaciones: totalPublicaciones,
            pageTitle: 'Tendencias',
            currentPage: 'tendencias'
        });
    } catch (error) {
        console.error("Error al obtener las tendencias:", error);
        res.status(500).send("Error al obtener las tendencias");
    }
});


module.exports = router;
