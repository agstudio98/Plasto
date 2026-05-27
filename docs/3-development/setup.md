# Guía de Instalación y Setup - Plasto

Este proyecto utiliza **pnpm** como gestor de paquetes por su eficiencia y velocidad.

## Requisitos Previos
- Node.js (v18+)
- MongoDB Atlas o instancia local de MongoDB.
- pnpm instalado (`npm install -g pnpm`).

## 1. Clonar y Configurar Backend
```bash
cd backend
pnpm install
```

Crea un archivo `.env` en la carpeta `backend` con las siguientes variables:
```env
MONGODB_URI=tu_uri_de_mongodb
JWT_SECRET=una_clave_secreta_segura
PORT=3001
GOOGLE_CLIENT_ID=tu_cliente_id_google
```

## 2. Configurar Frontend
```bash
cd frontend
pnpm install
```

## 3. Ejecución
Para iniciar el proyecto en desarrollo:

**Backend:**
```bash
cd backend
pnpm dev
```

**Frontend:**
```bash
cd frontend
pnpm dev
```

## 4. Pruebas Unitarias
El backend incluye una suite de pruebas con Jest.
```bash
cd backend
pnpm test
```

## 5. Población de Datos (Seed)
Si deseas cargar datos de prueba iniciales:
```bash
cd backend
node seed.js
```
