# Documentación de la API - Plasto

**Base URL:** `/api`

## 🔐 Usuarios (Auth)
- **POST `/users/login`**: Autenticación manual.
- **POST `/users/register`**: Registro de nuevo usuario.
- **POST `/users/google`**: Login vía Google OAuth.
- **PUT `/users/profile`**: Actualiza datos de perfil (Requiere Auth).
- **POST `/users/upload`**: Subida de avatar (Multipart/Form-Data).

## 📚 Cursos
- **GET `/courses`**: Obtiene todos los cursos. Soporta filtro `?creator=ID`.
- **GET `/courses/:id`**: Obtiene el detalle de un curso específico.
- **POST `/courses`**: Crea un nuevo curso (Requiere Auth).
- **PUT `/courses/:id`**: Actualiza un curso (Solo autor).
- **DELETE `/courses/:id`**: Elimina un curso (Solo autor).

## 💬 Foro (Debates)
- **GET `/topics`**: Lista de temas con estadísticas. Filtros: `category`, `search`, `author`.
- **GET `/topics/:id`**: Detalle del tema.
- **POST `/topics`**: Crear nuevo debate (Requiere Auth).
- **PUT `/topics/:id`**: Editar debate (Solo autor).
- **DELETE `/topics/:id`**: Eliminar debate y sus comentarios (Solo autor).

## 🗨 Comentarios
- **GET `/topics/:id/comments`**: Obtiene comentarios anidados de un tema.
- **POST `/topics/:id/comments`**: Publicar comentario o respuesta.

## 🛠 Soporte
- El sistema de soporte utiliza una estructura de árbol definida en el frontend y consultada vía i18n para respuestas dinámicas.
