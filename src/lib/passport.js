const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;

const pool = require('../database');
const helpers = require('./helpers');

// Iniciar sesión
passport.use('local.ingreso', new LocalStrategy({
    usernameField: 'correo',
    passwordField: 'password',
    passReqToCallback: true
}, async (req, correo, password, done) => {
    const filas = await pool.query('SELECT * FROM usuario WHERE correo = ?', [correo]);
    if (filas.length > 0) {
        const usuario = filas[0];
        const validPassword = await helpers.matchPassword(password, usuario.password);
        if (validPassword) {
            done(null, usuario, req.flash('exito', 'Bienvenido ' + usuario.correo));
        } else {
            done(null, false, req.flash('mensajes', 'Contraseña incorrecta'));
        }
    } else {
        return done(null, false, req.flash('mensajes', 'El correo no existe'));
    }
}));

// Registro
passport.use('local.registro', new LocalStrategy({
    usernameField: 'correo',
    passwordField: 'password',
    passReqToCallback: true
}, async (req, correo, password, done) => {
    const { nombre, apellido } = req.body;
    try {
        const usuarioExistente = await pool.query('SELECT * FROM usuario WHERE correo = ?', [correo]);

        if (usuarioExistente.length > 0) {
            return done(null, false, req.flash('mensajes', 'El correo electrónico ya está en uso.'));
        }
        const nuevoUsuario = {
            nombre,
            apellido,
            correo,
            password
        }; 
        nuevoUsuario.password = await helpers.encryptPassword(password);
        
        const resultado = await pool.query('INSERT INTO usuario SET ?', [nuevoUsuario]);
        nuevoUsuario.idUsuario = resultado.insertId;
        
        return done(null, nuevoUsuario);
    } catch (error) {
        console.error('Error en el proceso de registro:', error);
        return done(error);
    }
}));

// Serializar y deserializar usuario
passport.serializeUser((usuario, done) => {
    done(null, usuario.idUsuario);
});

passport.deserializeUser(async (idUsuario, done) => {
    try {
        const filas = await pool.query('SELECT * FROM usuario WHERE idUsuario = ?', [idUsuario]);
        
        if (filas.length === 0) {
            return done(null, false);  
        }

        done(null, filas[0]);
    } catch (error) {
        done(error, null);  
    }
});
