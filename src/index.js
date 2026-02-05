const express = require('express');
const morgan = require('morgan');
const {engine} = require('express-handlebars');
const path = require('path');
const exp = require('constants');
const flash = require('connect-flash');
const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);
const passport = require('passport');
const database = require('./config');

//Inicializaciones

const app = express();

require('./lib/passport');

//Configuraciones

app.set('port', process.env.PORT || 4000);

app.set('views', path.join(__dirname, 'views'));

app.engine('.hbs', engine({
    defaultLayout: 'main',
    LayoutsDir: path.join(app.get('views'), 'layouts'),
    partialsDir: path.join(app.get('views'), 'partials'),
    extname: '.hbs',
    helpers: require('./lib/handlebars')
}));

app.set('view engine', '.hbs');

//Middlewares

app.use(session({
    secret: 'proyectoTFG',
    resave: false,
    saveUninitialized: false,
    store: new MySQLStore(database)
}));

app.use(morgan('dev'));
app.use(express.urlencoded({extended: false}));
app.use(express.json());
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());

//Variables globales

app.use((req, res, next) => {
    app.locals.mensajes = req.flash('mensajes');
    app.locals.exito = req.flash('exito');
    app.locals.usuario = req.user;
    next();
});

//Rutas

app.get('/', (req, res) => {
    res.redirect('/index');
});

app.use('/index',require('./routes/index'));

app.use('/publicacion', require('./routes/publicacion.js'));
app.use('/autenticacion', require('./routes/autenticacion.js'));
app.use('/tendencias', require('./routes/tendencias.js'));

//Public

app.use(express.static(path.join(__dirname, 'public')));

//Inicializacion del Server

app.listen(app.get('port'), () => {
    console.log('Server en puerto', app.get('port'));
});

