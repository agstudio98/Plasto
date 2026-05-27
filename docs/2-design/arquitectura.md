# Arquitectura del Sistema - Plasto

Plasto utiliza una arquitectura moderna basada en el stack **MERN** (MongoDB, Express, React, Node.js), desacoplada y centrada en la experiencia de usuario.

## 🧱 Componentes de la Arquitectura

### Frontend (React + Vite)
- **Framework:** React con TypeScript para mayor robustez.
- **Estado Global:** Context API (`AuthContext`) para la gestión de la sesión y persistencia local.
- **UI/UX:** Tailwind CSS para una interfaz limpia, responsiva y profesional.
- **Routing:** React Router para la navegación entre páginas (Catálogo, Perfil, Creador, Foro).
- **i18n:** `react-i18next` para el soporte multi-idioma (es.json / en.json).
- **Diálogos:** Componentes personalizados (`Modal`, `Notification`) para reemplazar alertas nativas del navegador.

### Backend (Node.js + Express)
- **Servidor:** Express.js gestionando rutas RESTful.
- **Autenticación:** Middleware de protección JWT y validación de Google OAuth.
- **Servicios:** Lógica de negocio separada en la capa de `services/` para facilitar las pruebas unitarias.
- **Seguridad:** Bcrypt para el hashing de contraseñas y CORS configurado.

### Base de Datos (MongoDB + Mongoose)
- **Persistencia:** Base de datos NoSQL con Mongoose para el modelado de esquemas.
- **Población:** Servicio `seedService` para garantizar que la plataforma siempre tenga contenido inicial.

## 🛠 Patrones Aplicados
1.  **SRP (Single Responsibility Principle):** Controladores y servicios con responsabilidades únicas.
2.  **Service Layer:** Desacoplamiento de la lógica de negocio del framework de la base de datos.
3.  **Middleware Pattern:** Para validación de tokens y subida de archivos (Multer).
4.  **Component Composition:** En el frontend para crear una UI modular.

## 🔄 Flujo de Datos
1.  El usuario realiza una acción en la UI (React).
2.  Se invoca el servicio centralizado `api.ts`.
3.  La petición HTTP viaja al backend con el token JWT (si es privada).
4.  El Middleware valida el token.
5.  El Controlador llama al Servicio de Negocio.
6.  El Servicio interactúa con MongoDB vía Mongoose.
7.  La respuesta (JSON) es devuelta y el estado del Frontend se actualiza.
