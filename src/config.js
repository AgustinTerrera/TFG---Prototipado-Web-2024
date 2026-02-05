require('dotenv').config();

module.exports = {
    database: {
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        port: process.env.DB_PORT || '3307',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'tfg_database'
    },
    server: {
        port: process.env.PORT || 4000,
        nodeEnv: process.env.NODE_ENV || 'development'
    },
    session: {
        secret: process.env.SESSION_SECRET || 'tfg_session_secret_change_in_production'
    }
};