# Especificación de Requisitos del Sistema (SRS) - Plasto

**Versión:** 1.1  
**Fecha:** 20 de Abril, 2026  
**Descripción:** Basado en el estándar IEEE 830 (simplificado).

## 1. Introducción
Plasto es una plataforma web dedicada a la democratización del conocimiento mediante cursos de código abierto. Permite a creadores publicar contenido y a estudiantes acceder a él de forma gratuita y bilingüe.

## 2. Descripción General

### 2.1 Funciones del Producto
- Autenticación de usuarios (Local y Google).
- Gestión de Perfil de Usuario (Avatar, datos personales, seguridad).
- Catálogo de cursos con búsqueda y filtrado por categorías.
- Modo Creador para la publicación y edición de cursos (módulos de texto y video).
- Foro de debate con hilos y respuestas anidadas.
- Soporte técnico asistido mediante un árbol de decisiones dinámico.
- Internacionalización completa (Español/Inglés).

### 2.2 Características de los Usuarios
- **Estudiante:** Busca, visualiza cursos y participa en el foro.
- **Instructor:** Crea, edita y gestiona sus propios cursos y debates.
- **Admin:** Gestión global del sistema (población de datos iniciales).

## 3. Requisitos Específicos

### 3.1 Requisitos Funcionales (RF)
- **RF-01 (Auth):** El sistema debe permitir el registro y login mediante JWT y Google OAuth.
- **RF-02 (Cursos):** Los instructores deben poder crear cursos con múltiples módulos (texto/Markdown o video).
- **RF-03 (Foro):** Los usuarios deben poder iniciar debates y responder a otros usuarios.
- **RF-04 (Gestión):** El usuario debe poder editar su perfil y gestionar sus propios contenidos (Mis Cursos/Mis Debates).
- **RF-05 (i18n):** La interfaz debe cambiar dinámicamente entre español e inglés.

### 3.2 Requisitos No Funcionales (RNF)
- **RNF-01 (Usabilidad):** Uso de una interfaz moderna, limpia y responsiva.
- **RNF-02 (Rendimiento):** Búsqueda instantánea en el catálogo y foro mediante filtrado reactivo.
- **RNF-03 (Seguridad):** Contraseñas encriptadas con Bcrypt y rutas protegidas por middleware.
- **RNF-04 (Fiabilidad):** Base de datos MongoDB con persistencia y esquemas validados.

## 4. Apéndices
- Stack Tecnológico: MongoDB, Express, React, Node.js (MERN).
- Gestión de dependencias: pnpm.
