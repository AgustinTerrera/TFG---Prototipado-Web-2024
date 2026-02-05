const bcrypt = require('bcryptjs');
const handlebars = require('handlebars');

const helpers = {};
// Encriptar contraseña
helpers.encryptPassword = async (password) => {
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);
    return hash;
};

// Comparar contraseñas
helpers.matchPassword = async (password, savedPassword) => {
    try {
        return await bcrypt.compare(password, savedPassword);
    } catch (e) {
        console.log(e);
    }
};

// Handlebars helpers
// increment: Incrementa un valor
handlebars.registerHelper('increment', function(value) {
    return parseInt(value) + 1;
});

// multiply: Multiplica dos valores
handlebars.registerHelper('multiply', function(a, b) {
    return a * b;
});

module.exports = helpers;