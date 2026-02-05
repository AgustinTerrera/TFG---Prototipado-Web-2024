const { format, register } = require('timeago.js');

// Define correctamente las traducciones para español
const localeEs = (number, index, totalSec) => [
    ['justo ahora', 'en un rato'],
    ['hace %s segundos', 'en %s segundos'],
    ['hace 1 minuto', 'en 1 minuto'],
    ['hace %s minutos', 'en %s minutos'],
    ['hace 1 hora', 'en 1 hora'],
    ['hace %s horas', 'en %s horas'],
    ['hace 1 día', 'en 1 día'],
    ['hace %s días', 'en %s días'],
    ['hace 1 semana', 'en 1 semana'],
    ['hace %s semanas', 'en %s semanas'],
    ['hace 1 mes', 'en 1 mes'],
    ['hace %s meses', 'en %s meses'],
    ['hace 1 año', 'en 1 año'],
    ['hace %s años', 'en %s años']
][index];

// Registra el idioma español
register('es', localeEs);

const helpers = {};

// Usa el formato de `timeago.js` con el idioma español
helpers.timeago = (timestamp) => {
    return format(timestamp, 'es');  // Especifica el idioma 'es' para español
};

helpers.eq = (a, b) => a === b; // Compara si dos valores son iguales

module.exports = helpers ;
