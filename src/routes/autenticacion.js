const express = require('express');
const router = express.Router();

const passport = require('passport');

const { estaAutenticado, noAutenticado } = require('../lib/autenticar');

// Rutas

// Ruta para registrar un usuario, se verifica que el usuario no esté autenticado.
router.get('/registrar-usuario', noAutenticado, (req, res) => {
    res.render('autenticacion/registrar-usuario',{pageTitle: 'Registro'} );
});

/* Ruta para registrar un usuario, se verifica que el usuario no esté autenticado, se utiliza passport para el registro. y se redirige a la página de perfil, 
si no se logra el registro se redirige a la página de registro.*/
router.post('/registrar-usuario', noAutenticado, passport.authenticate('local.registro', {
    successRedirect: 'perfil',
    failureRedirect: 'registrar-usuario',
    failureFlash: true
}));

// Ruta para iniciar sesión, se verifica que el usuario no esté autenticado
router.get('/iniciar-usuario', noAutenticado, (req, res) => {
    res.render('autenticacion/iniciar-usuario',{pageTitle: 'Iniciar Sesión'} );
});

// Ruta para iniciar sesión, se verifica que el usuario no esté autenticado, se utiliza passport para el inicio de sesión. y se redirige a la página de perfil.
router.post('/iniciar-usuario',noAutenticado , passport.authenticate('local.ingreso', {
    successRedirect: 'perfil',
    failureRedirect: 'iniciar-usuario',
    failureFlash: true
}));

// Ruta para mostrar el perfil del usuario, se verifica que el usuario esté autenticado
router.get('/perfil', estaAutenticado , (req, res) => {
    res.render('partials/perfil', {pageTitle: 'Perfil'} );
});

// Ruta para cerrar sesión, se verifica que el usuario esté autenticado, se cierra la sesión y se redirige a la página de inicio de sesión.
router.get("/cerrar-sesion", estaAutenticado , (req, res, next) => {
    req.logOut(req.user, err => {
        if(err) return next(err);
        res.redirect("iniciar-usuario");  
    });
});



module.exports = router;