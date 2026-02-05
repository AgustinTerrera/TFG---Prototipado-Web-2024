# Sistema Web de Centralización y Análisis de Datos sobre Fallos del Automotor

> Trabajo Final de Grado - Licenciatura en Informática

Plataforma web para publicar y resolver consultas técnicas sobre vehículos. Los usuarios pueden compartir problemas mecánicos, eléctricos o electrónicos y recibir ayuda de la comunidad.

## 🚀 Stack Tecnológico

- **Backend**: Node.js + Express.js
- **Frontend**: Handlebars.js + Bootstrap
- **Base de Datos**: MySQL 
- **Autenticación**: Passport.js + bcrypt
- **Gestión de Sesiones**: express-session + express-mysql-session

## ⚙️ Instalación

### Requisitos

- Node.js (v14+)
- MySQL (v5.7+)

### Pasos

1. **Clonar el repositorio**
```bash
   git clone "..."
   cd tfg-prototipo
```

2. **Instalar dependencias**
```bash
   npm install
```

3. **Configurar base de datos**
   - Crear una BD llamada `tfg_database` en MySQL
   - Importar el archivo `database/schema.sql`
   - Crear manualmente al menos un usuario para poder ingresar

4. **Configurar variables de entorno**
   
   Copiar `.env.example` a `.env` y ajustar credenciales:
```env
   DB_HOST=localhost
   DB_USER=root
   DB_PORT=3307
   DB_PASSWORD=tu_password
   DB_NAME=tfg_database
   PORT=4000
```

5. **Ejecutar**
```bash
   npm run dev
```

6. **Acceder**
   
   Abrir `http://localhost:4000`

## 📁 Estructura
```
tfg-prototipo/
├── src/
│   ├── config.js            # Configuración (DB, server)
│   ├── database.js          # Conexión MySQL
│   ├── index.js             # Entry point
│   ├── lib/                 # Helpers (auth, bcrypt, handlebars)
│   ├── routes/              # Rutas (auth, publicaciones, tendencias)
│   ├── views/               # Templates Handlebars
│   └── public/              # CSS, imágenes
├── database/
│   └── schema.sql           # Estructura de BD
├── .env.example
└── package.json
```

## 🗂️ Base de Datos

**Tablas principales:**
- `usuario` - Gestión de usuarios
- `publicacion` - Consultas técnicas
- `comentario` - Respuestas y soluciones
- `sessions` - Sesiones persistentes

## 🔐 Seguridad

- Passwords hasheados con bcrypt
- Sesiones en MySQL
- Validación de inputs (express-validator)

## 📝 Notas

Este proyecto fue desarrollado como TFG en carácter de prototipo a finales de 2024. El código refleja el nivel de conocimiento de ese momento y contiene malas practicas que en la actualidad se evitan.

## 👨‍💻 Autor

**Agustín Terrera**
- GitHub: [@AgustinTerrera](https://github.com/AgustinTerrera)
- LinkedIn: [agustin-terrera](https://www.linkedin.com/in/agustin-terrera)

## 📄 Licencia

Proyecto académico - Trabajo Final de Grado