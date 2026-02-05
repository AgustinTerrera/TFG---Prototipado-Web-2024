const mysql = require('mysql');
const {promisify} = require('util');
const database = require('./config');

//Creacion de la conexion a la base de datos
const pool = mysql.createPool(database);

//Conexion a la base de datos
pool.getConnection((err, connection) => {
    if(err){
        if(err.code === 'PROTOCOL_CONNECTION_LOST'){
            console.error('La conexion con la base de datos fue cerrada');
        }
        if(err.code === 'ER_CON_COUNT_ERROR'){
            console.error('La base de datos tiene muchas conexiones');
        }
        if(err.code === 'ECONNREFUSED'){
            console.error('La conexion con la base de datos fue rechazada');
        }
    }
    if(connection) connection.release();
    console.log('BD esta conectada');
    return;
});

//Promisify - Conversion de callbacks a promesas
pool.query = promisify(pool.query);

module.exports = pool;