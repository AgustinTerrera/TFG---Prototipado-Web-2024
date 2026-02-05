module.exports = {
    
    // Verifica si el usuario está autenticado
    estaAutenticado: function(req, res, next) {
        if (req.isAuthenticated()) {
            return next();
        }
        res.redirect('/autenticacion/iniciar-usuario');
    }, 
    
    // Verifica si el usuario no está autenticado
    noAutenticado: function(req, res, next) {
        if (!req.isAuthenticated()) {
            return next();
        }
        res.redirect('/autenticacion/perfil');
    }
};