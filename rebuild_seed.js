
const fs = require('fs');
const es = JSON.parse(fs.readFileSync('frontend/src/assets/i18n/es.json', 'utf8'));
const en = JSON.parse(fs.readFileSync('frontend/src/assets/i18n/en.json', 'utf8'));

const courseMapping = [
  { key: 'PYTHON_DS', cat: 'Data Science', img: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?q=80&w=2070&auto=format&fit=crop' },
  { key: 'JS_ADV', cat: 'Programming', img: 'https://images.unsplash.com/photo-1579468118864-1b9ea3c0db4a?q=80&w=2070&auto=format&fit=crop' },
  { key: 'CYBER', cat: 'Cybersecurity', img: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2070&auto=format&fit=crop' },
  { key: 'MICRO', cat: 'Programming', img: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?q=80&w=2069&auto=format&fit=crop' },
  { key: 'FLUTTER', cat: 'Mobile', img: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?q=80&w=2070&auto=format&fit=crop' },
  { key: 'SQL_OPT', cat: 'Database', img: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?q=80&w=2042&auto=format&fit=crop' },
  { key: 'VUE', cat: 'Web', img: 'https://images.unsplash.com/photo-1547658719-da2b51169166?q=80&w=2064&auto=format&fit=crop' },
  { key: 'ANGULAR', cat: 'Web', img: 'https://images.unsplash.com/photo-1547658719-da2b51169166?q=80&w=2064&auto=format&fit=crop' },
  { key: 'NEXTJS', cat: 'Web', img: 'https://images.unsplash.com/photo-1618477388954-7852f32655ec?q=80&w=1964&auto=format&fit=crop' },
  { key: 'SVELTE', cat: 'Web', img: 'https://images.unsplash.com/photo-1547658719-da2b51169166?q=80&w=2064&auto=format&fit=crop' },
  { key: 'GOLANG', cat: 'Programming', img: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?q=80&w=2069&auto=format&fit=crop' },
  { key: 'RUST', cat: 'Programming', img: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?q=80&w=2069&auto=format&fit=crop' },
  { key: 'SPRING', cat: 'Programming', img: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?q=80&w=2069&auto=format&fit=crop' },
  { key: 'LARAVEL', cat: 'Web', img: 'https://images.unsplash.com/photo-1547658719-da2b51169166?q=80&w=2064&auto=format&fit=crop' },
  { key: 'DJANGO', cat: 'Web', img: 'https://images.unsplash.com/photo-1547658719-da2b51169166?q=80&w=2064&auto=format&fit=crop' },
  { key: 'TS_DEEP', cat: 'Programming', img: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?q=80&w=2069&auto=format&fit=crop' },
  { key: 'AWS', cat: 'Cloud', img: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072&auto=format&fit=crop' },
  { key: 'TERRAFORM', cat: 'DevOps', img: 'https://images.unsplash.com/photo-1667372333374-0d449bf3b283?q=80&w=2070&auto=format&fit=crop' },
  { key: 'LINUX', cat: 'Programming', img: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?q=80&w=2069&auto=format&fit=crop' },
  { key: 'DEVOPS', cat: 'DevOps', img: 'https://images.unsplash.com/photo-1667372333374-0d449bf3b283?q=80&w=2070&auto=format&fit=crop' },
  { key: 'TENSORFLOW', cat: 'AI', img: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?q=80&w=2070&auto=format&fit=crop' },
  { key: 'PYTORCH', cat: 'AI', img: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?q=80&w=2070&auto=format&fit=crop' },
  { key: 'SPARK', cat: 'Data Science', img: 'https://images.unsplash.com/photo-1551288049-bbda38a5f85d?q=80&w=2070&auto=format&fit=crop' },
  { key: 'MONGODB', cat: 'Database', img: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?q=80&w=2042&auto=format&fit=crop' },
  { key: 'NLP', cat: 'AI', img: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?q=80&w=2070&auto=format&fit=crop' },
  { key: 'GRAPHQL', cat: 'Web', img: 'https://images.unsplash.com/photo-1547658719-da2b51169166?q=80&w=2064&auto=format&fit=crop' }
];

const newCourses = courseMapping.map(cm => {
    const key = cm.key;
    const esData = es.COURSES_DATA[key];
    const enData = en.COURSES_DATA[key];
    
    const modules = [];
    for (let i = 1; i <= 8; i++) {
        const title = esData['M' + i] || ('Módulo ' + i);
        const titleEn = enData['M' + i] || ('Module ' + i);
        let content = esData['M' + i + '_CONTENT'] || title;
        let contentEn = enData['M' + i + '_CONTENT'] || titleEn;
        
        modules.push({
            title,
            content,
            contentEn,
            type: 'text'
        });
    }
    
    return {
        translationKey: key,
        category: cm.cat,
        title: esData.TITLE,
        titleEn: enData.TITLE,
        description: esData.DESC,
        descriptionEn: enData.DESC,
        coverImage: cm.img,
        modules
    };
});

const filePrefix = `/**
 * @fileoverview Servicio de Inicialización de Datos (Seed Service) - Versión Robusta
 * 
 * Este servicio garantiza que el sistema siempre tenga datos para mostrar.
 * Aplica lógica de "Población Selectiva": si faltan temas de foro pero hay usuarios,
 * solo crea los temas, manteniendo la integridad de las cuentas creadas.
 */

const User = require('../models/User');
const Course = require('../models/Course');
const Topic = require('../models/Topic');
const Comment = require('../models/Comment');
const bcrypt = require('bcryptjs');

// --- CONFIGURACIONES MAESTRAS ---

const DEFAULT_USERS = [
  { name: 'Admin Plasto', email: 'admin@plasto.com', password: 'password123', role: 'admin', username: 'admin' },
  { name: 'Lucas Tech', email: 'lucas@example.com', password: 'password123', role: 'instructor', username: 'LucasDev' },
  { name: 'Sofía UX', email: 'sofia@example.com', password: 'password123', role: 'student', username: 'SofiDesign' }
];

const FORUM_TOPICS_CONFIG = [
  { title: "¿Es React el futuro del desarrollo Web?", titleEn: "Is React the future of Web development?", content: "Con la llegada de Next.js 14 y los Server Components, ¿creen que React seguirá dominando?", contentEn: "With the arrival of Next.js 14 and Server Components, do you think React will continue to dominate?", category: "Programación", categoryEn: "Programming", tags: ["React", "Web"] },
  { title: "IA en el desarrollo de software: ¿Aliada o Amenaza?", titleEn: "AI in software development: Ally or Threat?", content: "Herramientas como GitHub Copilot están cambiando todo. ¿Qué opinan?", contentEn: "Tools like GitHub Copilot are changing everything. What do you think?", category: "IA", categoryEn: "AI", tags: ["IA", "Empleo"] },
  { title: "Mejor stack para una Startup en 2024", titleEn: "Best stack for a Startup in 2024", content: "Si tuvieran que empezar hoy, ¿qué elegirían?", contentEn: "If you had to start today, what would you choose?", category: "Negocios", categoryEn: "Business", tags: ["Startup", "Stack"] },
  { title: "Svelte vs Vue: Mi experiencia", titleEn: "Svelte vs Vue: My experience", content: "He probado ambos y aquí les cuento por qué prefiero uno sobre el otro.", contentEn: "I've tried both and here's why I prefer one over the other.", category: "Programación", categoryEn: "Programming", tags: ["Svelte", "Vue"] },
  { title: "Cómo conseguir el primer empleo como Dev", titleEn: "How to get your first job as a Dev", content: "Consejos para los que están empezando y no saben por dónde ir.", contentEn: "Tips for those starting out and don't know where to go.", category: "Carreras", categoryEn: "Careers", tags: ["Junior", "Empleo"] }
];

const COURSES_CONFIG = `;

const fileSuffix = `;

/**
 * Punto de entrada principal para la verificación de datos.
 */
const checkAndSeed = async () => {
  try {
    const [userCount, topicCount, courseCount] = await Promise.all([
      User.countDocuments(),
      Topic.countDocuments(),
      Course.countDocuments()
    ]);

    // 1. Verificación de Usuarios
    let users;
    if (userCount === 0) {
      console.log('[SeedService]: No hay usuarios. Creando perfiles base...');
      users = await seedUsers();
    } else {
      users = await User.find();
    }

    // 2. Verificación de Temas
    if (topicCount === 0) {
      console.log('[SeedService]: Foro vacío detectado. Poblando hilos de debate...');
      await seedTopics(users);
    }

    // 3. Verificación de Cursos
    if (courseCount === 0) {
      console.log('[SeedService]: Catálogo vacío. Generando cursos iniciales...');
      await seedCourses(users);
    }

    console.log('[SeedService]: Integridad de datos verificada (OK).');

  } catch (error) {
    console.error('[SeedService] Error en chequeo automático:', error.message);
  }
};

/**
 * Ejecuta un seed completo (limpia y vuelve a poblar).
 * Útil para el script manual backend/seed.js
 */
const runSeed = async () => {
  try {
    console.log('[SeedService]: Iniciando reset total de base de datos...');
    await Promise.all([
      User.deleteMany({}),
      Topic.deleteMany({}),
      Course.deleteMany({}),
      Comment.deleteMany({})
    ]);
    
    const users = await seedUsers();
    await Promise.all([
      seedTopics(users),
      seedCourses(users)
    ]);
    
    console.log('[SeedService]: Reset y Seed completado con éxito.');
  } catch (error) {
    console.error('[SeedService]: Error durante el reset:', error);
    throw error;
  }
};

/**
 * Crea usuarios por defecto.
 */
const seedUsers = async () => {
  const salt = await bcrypt.genSalt(10);
  const createdUsers = [];
  for (const u of DEFAULT_USERS) {
    const hashedPassword = await bcrypt.hash(u.password, salt);
    const user = await User.create({ ...u, password: hashedPassword });
    createdUsers.push(user);
  }
  console.log('[Seed]: Usuarios creados con éxito.');
  return createdUsers;
};

/**
 * Crea temas de foro vinculándolos a los usuarios proporcionados.
 */
const seedTopics = async (users) => {
  if (!users || users.length === 0) return;

  const topicsToInsert = FORUM_TOPICS_CONFIG.map((t, index) => ({
    ...t,
    author: users[index % users.length]._id // Asigna autores rotativos
  }));

  await Topic.insertMany(topicsToInsert);
  console.log(\`[Seed]: \${topicsToInsert.length} debates insertados en el foro.\`);
};

/**
 * Crea cursos vinculándolos a los usuarios (instructores/admins).
 */
const seedCourses = async (users) => {
  if (!users || users.length === 0) return;

  // Filtramos usuarios que puedan ser instructores o admin
  const instructors = users.filter(u => u.role === 'admin' || u.role === 'instructor');
  const creator = instructors.length > 0 ? instructors[0]._id : users[0]._id;

  const coursesToInsert = COURSES_CONFIG.map(c => ({
    ...c,
    creator
  }));

  await Course.insertMany(coursesToInsert);
  console.log(\`[Seed]: \${coursesToInsert.length} cursos insertados en el catálogo.\`);
};

module.exports = { checkAndSeed, runSeed };
`;

const fullContent = filePrefix + JSON.stringify(newCourses, null, 2) + fileSuffix;
fs.writeFileSync('backend/services/seedService.js', fullContent);
