# Diseño de la Base de Datos - Plasto

Plasto utiliza **MongoDB** con **Mongoose** como ODM. Los modelos están diseñados para ser flexibles y eficientes.

## 👤 User (Usuarios)
- `name`: String (Required)
- `username`: String (Unique)
- `email`: String (Unique)
- `password`: String (Hashed)
- `avatar`: String
- `role`: Enum ['student', 'instructor', 'admin']
- `preferences`: [String]

## 🎓 Course (Cursos)
- `title`: String (Required)
- `description`: String (Required)
- `category`: String
- `coverImage`: String
- `translationKey`: String (Para i18n dinámico)
- `modules`: Array de sub-documentos
  - `title`: String
  - `content`: String
  - `type`: Enum ['text', 'video']
- `creator`: ObjectId (Ref: User)

## 🗣 Topic (Foro)
- `title`: String (Required)
- `content`: String (Required)
- `author`: ObjectId (Ref: User)
- `category`: String
- `tags`: [String]

## 💬 Comment (Comentarios)
- `content`: String
- `user`: ObjectId (Ref: User)
- `topic`: ObjectId (Ref: Topic)
- `parentComment`: ObjectId (Para anidamiento/respuestas)
- `rating`: Number (1-5, opcional para debates)

## 📊 Relaciones
- **Uno a Muchos:** Un usuario puede crear múltiples cursos y debates.
- **Auto-relación:** Los comentarios pueden tener un `parentComment` para crear hilos de discusión.
- **Referenciación:** Mongoose `populate` se utiliza para obtener los datos de los autores en las consultas de listado.
