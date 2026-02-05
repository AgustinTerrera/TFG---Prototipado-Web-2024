const express = require('express');
const router = express.Router();
const pool = require('../database');

const { estaAutenticado, noAutenticado } = require('../lib/autenticar');

// Ruta para publicar una falla
router.get('/publicar',estaAutenticado, (req, res) => {
    res.render('publicacion/publicar',{pageTitle: 'Publicar Falla',currentPage: 'publicaciones'} );
}  );

// Ruta para guardar la publicación
router.post('/publicar', estaAutenticado, async (req, res) => {
    const { titulo, descripcion, modelo, marca, añoVehiculo, kilometraje, tipoFallo } = req.body;
    
    // Validación en el servidor
    if (!titulo || !descripcion || !modelo || !marca || !añoVehiculo || !kilometraje || !tipoFallo) {
        req.flash('mensajes', 'Por favor, complete todos los campos.');
        return res.redirect('/publicacion/publicar'); 
    }

    // Validación de rango para el año del vehículo
    if (añoVehiculo < 1901 || añoVehiculo > 2155) {
        req.flash('mensajes', 'El año del vehículo debe estar entre 1901 y 2155.');
        return res.redirect('/publicacion/publicar'); 
    }

    const newLink = {
        titulo,
        descripcion,
        modelo,
        marca,
        añoVehiculo,
        kilometraje,
        tipoFallo,
        idUsuario: req.user.idUsuario,
    };

    await pool.query('INSERT INTO publicacion SET ?', [newLink]);
    req.flash('exito', 'Publicación guardada correctamente');
    res.redirect('/publicacion');
});



// Ruta para mostrar todas las publicaciones
router.get('/', async (req, res) => {
    const publicacion = await pool.query('SELECT * FROM publicacion');
    publicacion.sort((a, b) => b.idPublicacion - a.idPublicacion); 
    res.render('publicacion/publicaciones', { publicacion, pageTitle: 'Publicaciones',currentPage: 'publicaciones' });
});

// Ruta para mostrar las publicaciones de un usuario
router.get('/mispublicaciones', estaAutenticado, async (req, res) => {
    const publicacion = await pool.query('SELECT * FROM publicacion WHERE idUsuario = ?', [req.user.idUsuario]); 
    publicacion.sort((a, b) => b.idPublicacion - a.idPublicacion); 
    res.render('publicacion/mispublicaciones', { publicacion, pageTitle: 'Mis Publicaciones',currentPage: 'publicaciones'}); 
});

// Ruta para eliminar una publicación
router.get('/eliminar/:idPublicacion',estaAutenticado ,async (req, res) => {
    const { idPublicacion } = req.params;
    await pool.query('DELETE FROM publicacion WHERE idPublicacion = ?', [idPublicacion]);
    req.flash('exito', 'Publicacion eliminada correctamente');
    res.redirect('/publicacion/mispublicaciones');
});
// Ruta para modificar una publicación
router.get('/modificar/:idPublicacion', estaAutenticado, async (req, res) => {
    const { idPublicacion } = req.params;
    const publicacion = await pool.query('SELECT * FROM publicacion WHERE idPublicacion = ?', [idPublicacion]);
    res.render('publicacion/modificar', {publicacion: publicacion[0], pageTitle: 'Modificar',currentPage: 'publicaciones'});
});

// Ruta para modificar la publicación
router.post('/modificar/:idPublicacion', estaAutenticado, async (req, res) => {
    const { idPublicacion } = req.params;
    const { titulo, descripcion, modelo, marca, añoVehiculo, kilometraje, tipoFallo } = req.body;
    const newLink = {
        titulo,
        descripcion,
        modelo,
        marca,
        añoVehiculo,
        kilometraje,
        tipoFallo
    };
    await pool.query('UPDATE publicacion set ? WHERE idPublicacion = ?', [newLink, idPublicacion]);
    req.flash('exito', 'Publicacion modificada correctamente');
    res.redirect('/publicacion/mispublicaciones');
});

// Ruta para comentar una publicación
router.post('/verpublicacion/:idPublicacion/comentar',estaAutenticado, async (req, res) => {
    const { idPublicacion } = req.params;
    const { contenido } = req.body;
    const idUsuario = req.user.idUsuario; // Suponiendo que el idUsuario viene de la sesión del usuario autenticado

    // Inserta el comentario en la base de datos
    await pool.query('INSERT INTO comentario (contenido, idUsuario, idPublicacion, fechaComentario) VALUES (?, ?, ?, NOW())', 
        [contenido, idUsuario, idPublicacion]);

    // Redirige de nuevo a la página de la publicación
    res.redirect(`/publicacion/verpublicacion/${idPublicacion}`);
});

// Ruta para responder a un comentario "padre" o el primero en una publicación
router.post('/verpublicacion/:idPublicacion/responder/:idComentarioPadre', estaAutenticado,async (req, res) => {
    const { idPublicacion, idComentarioPadre } = req.params;
    const { contenido } = req.body;
    const idUsuario = req.user.idUsuario;
    await pool.query('INSERT INTO comentario (contenido, idUsuario, idPublicacion, fechaComentario, idComentarioPadre) VALUES (?, ?, ?, NOW(), ?)', 
        [contenido, idUsuario, idPublicacion, idComentarioPadre]);

    res.redirect(`/publicacion/verpublicacion/${idPublicacion}`);
});

// Ruta para ver una publicación
router.get('/verpublicacion/:idPublicacion', estaAutenticado, async (req, res) => {
    const { idPublicacion } = req.params;

    // Consulta para obtener la publicación y el nombre del usuario asociado
    const publicacion = await pool.query(`
        SELECT p.*, u.nombre 
        FROM publicacion p
        JOIN usuario u ON p.idUsuario = u.idUsuario
        WHERE p.idPublicacion = ?
    `, [idPublicacion]);

    if (!publicacion.length) {
        return res.status(404).send('Publicación no encontrada');
    }

    // Consulta para obtener los comentarios asociados a la publicación
    const comentarios = await pool.query(`
        SELECT c.idComentario, c.contenido, c.fechaComentario, c.idComentarioPadre, c.esSolucion, u.nombre AS nombreUsuario
        FROM comentario c
        JOIN usuario u ON c.idUsuario = u.idUsuario
        WHERE c.idPublicacion = ?
        ORDER BY c.fechaComentario ASC
    `, [idPublicacion]);

    // Organiza los comentarios en una estructura jerárquica
    const comentariosJerarquicos = organizarComentarios(comentarios);

    // Verifica si el usuario autenticado es el dueño de la publicación
    const esDueno = (publicacion[0].idUsuario === req.user.idUsuario); // True si el usuario autenticado es el dueño

    // Renderiza la vista con la publicación, los comentarios y la información de si es el dueño
    res.render('publicacion/verpublicacion', {
        publicacion: publicacion[0],
        comentarios: comentariosJerarquicos,
        esDueno: esDueno, // Pasa la variable esDueno a la vista
        pageTitle: 'Publicacion',
    });
});


// Ruta para fijar un comentario como solución
router.post('/verpublicacion/:idPublicacion/fijar/:idComentario', estaAutenticado, async (req, res) => {
    const { idPublicacion, idComentario } = req.params;
    const idUsuario = req.user.idUsuario;

    // Verifica si el usuario autenticado es el dueño de la publicación
    const publicacion = await pool.query('SELECT * FROM publicacion WHERE idPublicacion = ? AND idUsuario = ?', [idPublicacion, idUsuario]);
    if (!publicacion.length) {
        return res.status(403).send("No tienes permiso para modificar esta publicación.");
    }

    // Consulta para verificar el estado actual de "esSolucion"
    const comentario = await pool.query('SELECT esSolucion FROM comentario WHERE idComentario = ?', [idComentario]);

    if (!comentario.length) {
        return res.status(404).send("Comentario no encontrado");
    }

    // Alterna el valor de "esSolucion" y actualiza en la base de datos
    const nuevoEstado = !comentario[0].esSolucion;
    await pool.query('UPDATE comentario SET esSolucion = ? WHERE idComentario = ?', [nuevoEstado, idComentario]);

    // Actualiza "estaSolucionada" en la tabla publicacion
    if (nuevoEstado) {
        await pool.query('UPDATE publicacion SET estaSolucionada = TRUE WHERE idPublicacion = ?', [idPublicacion]);
    } else {
        // Verifica si existen otros comentarios con "esSolucion = TRUE" para la misma publicacion
        const otrosComentariosSolucion = await pool.query('SELECT COUNT(*) AS count FROM comentario WHERE idPublicacion = ? AND esSolucion = TRUE', [idPublicacion]);
        if (otrosComentariosSolucion[0].count === 0) {
            await pool.query('UPDATE publicacion SET estaSolucionada = FALSE WHERE idPublicacion = ?', [idPublicacion]);
        }
    }

    res.redirect(`/publicacion/verpublicacion/${idPublicacion}`);
});


// Ruta para filtrar publicaciones
router.get('/filtrar', async (req, res) => {
    const { palabra, tipoFallo, solucion } = req.query;
    let query = 'SELECT * FROM publicacion WHERE 1 = 1';
    const params = [];

    // Agrega filtro por palabra clave si está presente
    if (palabra) {
        query += ' AND (titulo LIKE ? OR descripcion LIKE ? OR marca LIKE ? OR modelo LIKE ? OR añoVehiculo LIKE ?)';
        const palabraFiltro = `%${palabra}%`;
        params.push(palabraFiltro, palabraFiltro, palabraFiltro, palabraFiltro, palabraFiltro);
    }

    // Agrega filtro por tipo de fallo si está presente
    if (tipoFallo) {
        query += ' AND tipoFallo = ?';
        params.push(tipoFallo);
    }

    // Agrega filtro por estado de solución si está presente
    if (solucion !== undefined) {
        query += ' AND estaSolucionada = ?';
        params.push(solucion === '1');
    }

    try {
        const publicacion = await pool.query(query, params);
        publicacion.sort((a, b) => b.idPublicacion - a.idPublicacion); 
        res.render('publicacion/filtrar', { publicacion, pageTitle: 'Publicaciones', currentPage: 'publicaciones'});
    } catch (error) {
        console.error("Error al filtrar publicaciones:", error);
        res.status(500).send("Error al filtrar publicaciones");
    }
});

// Función para organizar los comentarios
function organizarComentarios(comentarios) {
    const mapaComentarios = {};

    // Primero, crea un mapa de comentarios por su ID
    comentarios.forEach(comentario => {
        comentario.respuestas = [];
        mapaComentarios[comentario.idComentario] = comentario;
    });

    // Luego, organiza los comentarios en una estructura jerárquica
    const comentariosJerarquicos = [];
    comentarios.forEach(comentario => {
        if (comentario.idComentarioPadre) {
            mapaComentarios[comentario.idComentarioPadre].respuestas.push(comentario);
        } else {
            comentariosJerarquicos.push(comentario);
        }
    });

    return comentariosJerarquicos;
}

module.exports = router;