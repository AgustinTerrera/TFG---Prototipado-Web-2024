const express = require('express');
const router = express.Router();
const { estaAutenticado, noAutenticado } = require('../lib/autenticar');

// Ruta para el inicio
router.get('/', (req, res) => {
    res.render('index',{pageTitle: 'Inicio', currentPage: 'index'} ); // Renderiza la vista index.hbs, con el título 'Inicio' y la clase currentPage 'index' para cambiar el estilo del navbar.
});


module.exports = router;