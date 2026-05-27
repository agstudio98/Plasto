# Diagramas - Plasto

A continuación se detalla la información necesaria para generar la documentación gráfica de la plataforma.

## 1. Diagrama Entidad Relación (ER)
El modelo de datos principal consta de las siguientes entidades:
- **User:** `_id`, `name`, `email`, `password`, `avatar`, `role`, `preferences` (theme, language), `createdAt`.
- **Course:** `_id`, `title`, `description`, `category`, `coverImage`, `authorId` (FK User), `createdAt`.
- **Module:** `_id`, `courseId` (FK Course), `title`, `content` (Rich Text), `orderIndex`, `createdAt`.
- **Comment:** `_id`, `userId` (FK User), `courseId` (FK Course), `moduleId` (FK Module), `text`, `createdAt`.
- **SupportTicket:** `_id`, `userId` (FK User), `message`, `status`, `createdAt`.

**Relaciones:**
- User (1) a (N) Course (Como Autor)
- Course (1) a (N) Module
- User (1) a (N) Comment
- Course (1) a (N) Comment
- User (1) a (N) SupportTicket

## 2. Diagrama UML: Estados (Curso)
Estados por los que pasa un curso en el ciclo de vida de un creador:
- **Borrador (Draft):** El curso está siendo editado en el "Creator.tsx". No es visible públicamente.
- **Publicado (Published):** El creador presiona "Publish". El curso entra en el catálogo principal ("Forum/Main.tsx").
- **Archivado (Archived):** El autor decide ocultar el curso del catálogo general.

## 3. Diagrama UML: Actividades (Creación de Curso)
Flujo de actividad del modo Creador:
1. Inicio (Usuario Logueado hace clic en '+').
2. Navega a la vista "Creator".
3. El sistema muestra formulario de metadatos (Título, Categoría, Portada).
4. El usuario configura la estructura de Módulos (Agrega Módulo 1, 2...).
5. Para cada módulo, el usuario ingresa al "Editor" de texto.
6. ¿Terminó de editar?
   - NO: Vuelve al paso 5.
   - SÍ: Continúa al paso 7.
7. El usuario presiona "Publicar".
8. El sistema valida los datos.
9. El curso es guardado en la base de datos (Backend).
10. Fin (Redirección al Catálogo).

## 4. Diagrama UML: Secuencia (Inicio de Sesión)
Proceso de autenticación:
1. `Actor (User)` ingresa a `User/Form.tsx` e introduce credenciales.
2. `Frontend` envía POST a `/api/users/login` al `Backend`.
3. `Backend (userController)` busca el usuario en `MongoDB (User Model)`.
4. `MongoDB` retorna el hash del usuario.
5. `Backend` verifica el password (bcrypt).
6. Si es válido, `Backend` genera un token `JWT`.
7. `Backend` responde con HTTP 200 y el token + datos de usuario al `Frontend`.
8. `Frontend` guarda el token y actualiza el estado global (Context).
9. El Navbar cambia su estado a "Logueado" (muestra Avatar).