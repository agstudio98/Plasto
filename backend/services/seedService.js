/**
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

const COURSES_CONFIG = [
  {
    "translationKey": "PYTHON_DS",
    "category": "Data Science",
    "title": "Python para Data Science",
    "titleEn": "Python for Data Science",
    "description": "Domina el análisis de datos, visualización y machine learning con Python.",
    "descriptionEn": "Master data analysis, visualization, and machine learning with Python.",
    "coverImage": "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?q=80&w=2070&auto=format&fit=crop",
    "modules": [
      {
        "title": "Introducción a Python y Entorno",
        "content": "Python es el lenguaje predominante en la ciencia de datos debido a su sintaxis legible y su ecosistema robusto de bibliotecas especializadas. En este primer contacto, instalaremos Anaconda, que es la distribución de Python más utilizada por científicos de datos, ya que incluye gestores de paquetes como conda y herramientas esenciales como Jupyter Notebooks, que permiten combinar código ejecutable con texto explicativo en un solo documento.\n\nEl entorno de desarrollo es crucial para mantener la consistencia en los proyectos. Aprenderemos a crear entornos virtuales aislados, lo que evita conflictos entre dependencias de diferentes proyectos. Esto es una práctica estándar en la industria para asegurar que el código sea reproducible y fácil de compartir con otros investigadores o ingenieros de datos.\n\nFinalmente, repasaremos los fundamentos de la sintaxis de Python aplicados al análisis de datos. Nos enfocaremos en tipos de datos mutables e inmutables, la indentación como bloque lógico y el uso de funciones integradas. Esta base sólida nos permitirá avanzar rápidamente hacia la manipulación de grandes volúmenes de información en los siguientes módulos.",
        "contentEn": "Python is the predominant language in data science due to its readable syntax and its robust ecosystem of specialized libraries. In this first contact, we will install Anaconda, which is the most widely used Python distribution by data scientists, as it includes package managers like conda and essential tools like Jupyter Notebooks, which allow combining executable code with explanatory text in a single document.\n\nThe development environment is crucial for maintaining consistency across projects. We will learn how to create isolated virtual environments, which prevents conflicts between dependencies of different projects. This is a standard industry practice to ensure that code is reproducible and easy to share with other researchers or data engineers.\n\nFinally, we will review the fundamentals of Python syntax applied to data analysis. We will focus on mutable and immutable data types, indentation as a logical block, and the use of built-in functions. This solid foundation will allow us to advance quickly towards the manipulation of large volumes of information in the following modules.",
        "type": "text"
      },
      {
        "title": "Estructuras de Datos y Control",
        "content": "Las estructuras de datos nativas de Python, como listas, diccionarios, tuplas y conjuntos, son las piezas fundamentales sobre las que se construyen los algoritmos de análisis. En este módulo, profundizaremos en el uso de comprensiones de listas (list comprehensions), una característica elegante que permite crear listas de forma más eficiente y concisa, algo vital cuando procesamos registros masivos en memoria.\n\nEl control de flujo mediante condicionales `if-else` y bucles `for` y `while` nos permite implementar la lógica necesaria para filtrar y transformar datos. Veremos cómo iterar sobre diccionarios y listas anidadas, técnicas esenciales cuando recibimos datos en formatos como JSON de APIs externas o bases de datos NoSQL. La eficiencia en la iteración es clave para reducir los tiempos de cómputo en procesos de preprocesamiento.\n\nAdemás, abordaremos la importancia de las tuplas para la inmutabilidad de los datos, lo que previene errores accidentales en la modificación de configuraciones o registros estáticos. Al finalizar este módulo, el estudiante será capaz de resolver problemas lógicos complejos y estructurar la información de manera óptima para su posterior análisis estadístico.",
        "contentEn": "Python's native data structures, such as lists, dictionaries, tuples, and sets, are the fundamental pieces upon which analysis algorithms are built. In this module, we will delve into the use of list comprehensions, an elegant feature that allows creating lists more efficiently and concisely, something vital when processing massive records in memory.\n\nFlow control through `if-else` conditionals and `for` and `while` loops allows us to implement the logic necessary to filter and transform data. We will see how to iterate over dictionaries and nested lists, essential techniques when we receive data in formats like JSON from external APIs or NoSQL databases. Efficiency in iteration is key to reducing computing times in preprocessing steps.\n\nAdditionally, we will address the importance of tuples for data immutability, which prevents accidental errors in modifying configurations or static records. By the end of this module, the student will be able to solve complex logical problems and structure information optimally for subsequent statistical analysis.",
        "type": "text"
      },
      {
        "title": "NumPy y Manipulación de Arrays",
        "content": "NumPy es la biblioteca fundamental para el cálculo científico en Python, proporcionando soporte para arreglos (arrays) multidimensionales y matrices de alto rendimiento. A diferencia de las listas estándar de Python, los arrays de NumPy permiten realizar operaciones vectorizadas, lo que significa que se pueden aplicar operaciones matemáticas sobre toda una estructura de datos sin necesidad de bucles explícitos, lo que resulta en un rendimiento miles de veces superior.\n\nExploraremos el concepto de 'broadcasting', una técnica poderosa que permite a NumPy trabajar con arreglos de diferentes formas durante las operaciones aritméticas. Esto es fundamental en el procesamiento de señales e imágenes, donde frecuentemente necesitamos normalizar o transformar grandes conjuntos de valores de manera uniforme. También aprenderemos a utilizar funciones universales (ufuncs) para cálculos estadísticos y trigonométricos rápidos.\n\nLa indexación avanzada y el filtrado por máscaras booleanas nos permitirán seleccionar subconjuntos de datos específicos de manera intuitiva y eficiente. El dominio de NumPy es un requisito indispensable para comprender cómo funcionan las bibliotecas de nivel superior como Pandas y Scikit-Learn, ya que la mayoría de los modelos de machine learning operan internamente con estructuras de datos de NumPy.",
        "contentEn": "NumPy is the fundamental library for scientific computing in Python, providing support for multidimensional arrays and high-performance matrices. Unlike standard Python lists, NumPy arrays allow for vectorized operations, meaning that mathematical operations can be applied over an entire data structure without the need for explicit loops, resulting in performance thousands of times superior.\n\nWe will explore the concept of 'broadcasting', a powerful technique that allows NumPy to work with arrays of different shapes during arithmetic operations. This is fundamental in signal and image processing, where we frequently need to normalize or transform large sets of values uniformly. We will also learn to use universal functions (ufuncs) for fast statistical and trigonometric calculations.\n\nAdvanced indexing and filtering by boolean masks will allow us to select specific subsets of data intuitively and efficiently. Mastering NumPy is an essential requirement for understanding how higher-level libraries like Pandas and Scikit-Learn work, as most machine learning models operate internally with NumPy data structures.",
        "type": "text"
      },
      {
        "title": "Pandas para Análisis de Datos",
        "content": "Pandas es la herramienta definitiva para la manipulación y el análisis de datos estructurados en Python. Sus dos estructuras principales, Series y DataFrames, permiten manejar datos tabulares de manera similar a una hoja de cálculo o una base de datos SQL, pero con la potencia de un lenguaje de programación completo. Aprenderemos a cargar datos desde diversas fuentes como CSV, Excel y bases de datos SQL de forma directa.\n\nUna de las mayores fortalezas de Pandas es su capacidad para gestionar datos faltantes y realizar operaciones de limpieza complejas de forma rápida. Veremos técnicas de indexación jerárquica, agrupación de datos con `groupby` para agregaciones estadísticas y la unión de múltiples conjuntos de datos mediante operaciones de `merge` y `join`. Estas habilidades son esenciales para consolidar información de diferentes fuentes en un único modelo de análisis.\n\nFinalmente, exploraremos el análisis de series temporales, una funcionalidad integrada en Pandas que facilita el manejo de fechas, frecuencias y ventanas móviles. Esto es vital para el análisis financiero, de ventas o cualquier fenómeno que evolucione con el tiempo. El estudiante terminará este módulo con la capacidad de transformar 'datos sucios' en información valiosa y lista para ser visualizada o modelada.",
        "contentEn": "Pandas is the definitive tool for manipulating and analyzing structured data in Python. Its two main structures, Series and DataFrames, allow handling tabular data similarly to a spreadsheet or a SQL database, but with the power of a full programming language. We will learn to load data from various sources such as CSV, Excel, and SQL databases directly.\n\nOne of Pandas' greatest strengths is its ability to manage missing data and perform complex cleaning operations quickly. We will see techniques for hierarchical indexing, grouping data with `groupby` for statistical aggregations, and merging multiple datasets using `merge` and `join` operations. These skills are essential for consolidating information from different sources into a single analysis model.\n\nFinally, we will explore time series analysis, a built-in functionality in Pandas that facilitates handling dates, frequencies, and moving windows. This is vital for financial, sales, or any analysis of phenomena that evolve over time. The student will finish this module with the ability to transform 'dirty data' into valuable information ready to be visualized or modeled.",
        "type": "text"
      },
      {
        "title": "Visualización con Matplotlib y Seaborn",
        "content": "La visualización de datos es el puente entre el análisis técnico y la comunicación de hallazgos. Matplotlib es la biblioteca base para la generación de gráficos en Python, permitiendo un control milimétrico sobre cada elemento del gráfico, desde los ejes hasta las anotaciones. Aprenderemos a construir gráficos de líneas, barras y dispersión, fundamentales para entender la distribución y las tendencias iniciales en nuestros conjuntos de datos.\n\nPor otro lado, Seaborn se basa en Matplotlib pero ofrece una interfaz de más alto nivel y estilos estéticos por defecto mucho más modernos. Seaborn brilla en la creación de gráficos estadísticos complejos como diagramas de caja (boxplots), mapas de calor (heatmaps) y gráficos de densidad. Veremos cómo estas herramientas facilitan la detección de valores atípicos (outliers) y la correlación entre múltiples variables de manera visual.\n\nDominar la personalización de gráficos es crucial para presentar informes profesionales. Estudiaremos cómo añadir títulos descriptivos, leyendas claras y paletas de colores accesibles que mejoren la legibilidad de la información. Al concluir el módulo, serás capaz de contar historias visuales impactantes que respalden tus conclusiones basadas en datos ante cualquier audiencia técnica o de negocios.",
        "contentEn": "Data visualization is the bridge between technical analysis and communicating findings. Matplotlib is the base library for generating graphics in Python, allowing for millimeter control over every element of the chart, from axes to annotations. We will learn to build line, bar, and scatter plots, fundamental for understanding initial distributions and trends in our datasets.\n\nOn the other hand, Seaborn is based on Matplotlib but offers a higher-level interface and much more modern default aesthetic styles. Seaborn shines in creating complex statistical graphics like boxplots, heatmaps, and density plots. We will see how these tools facilitate the detection of outliers and the correlation between multiple variables visually.\n\nMastering chart customization is crucial for presenting professional reports. We will study how to add descriptive titles, clear legends, and accessible color palettes that improve information readability. At the conclusion of the module, you will be able to tell impactful visual stories that support your data-driven conclusions before any technical or business audience.",
        "type": "text"
      },
      {
        "title": "Introducción al Machine Learning",
        "content": "El aprendizaje automático (Machine Learning) es la rama de la IA que permite a las computadoras aprender patrones a partir de los datos sin ser programadas explícitamente. Comenzaremos explorando el aprendizaje supervisado, centrándonos en algoritmos de regresión lineal para predecir valores continuos y regresión logística para tareas de clasificación. Utilizaremos Scikit-Learn, la biblioteca líder en la industria para este tipo de tareas.\n\nEs fundamental entender la división de los datos en conjuntos de entrenamiento y prueba para validar la capacidad de generalización de nuestros modelos. Aprenderemos conceptos como el sesgo (bias) y la varianza, y cómo equilibrarlos para evitar el sobreajuste (overfitting). También introduciremos algoritmos basados en árboles de decisión y bosques aleatorios (Random Forests), conocidos por su robustez y facilidad de interpretación.\n\nAdemás, daremos un vistazo al aprendizaje no supervisado mediante el algoritmo de K-means para la segmentación de datos. Esta técnica es muy útil para descubrir grupos naturales en los datos sin etiquetas previas, como en la segmentación de clientes por comportamiento de compra. Este módulo sienta las bases teóricas y prácticas para convertirte en un profesional capaz de construir modelos predictivos reales.",
        "contentEn": "Machine Learning is the branch of AI that allows computers to learn patterns from data without being explicitly programmed. We will start by exploring supervised learning, focusing on linear regression algorithms to predict continuous values and logistic regression for classification tasks. We will use Scikit-Learn, the industry-leading library for these types of tasks.\n\nIt is fundamental to understand the division of data into training and testing sets to validate the generalization capacity of our models. We will learn concepts like bias and variance, and how to balance them to avoid overfitting. We will also introduce algorithms based on decision trees and random forests, known for their robustness and ease of interpretation.\n\nAdditionally, we will take a look at unsupervised learning using the K-means algorithm for data segmentation. This technique is very useful for discovering natural groups in data without prior labels, such as in customer segmentation by purchasing behavior. This module lays the theoretical and practical foundations to become a professional capable of building real predictive models.",
        "type": "text"
      },
      {
        "title": "Limpieza y Preprocesamiento",
        "content": "La preparación de datos es a menudo la fase más laboriosa y crítica de cualquier proyecto de ciencia de datos. En este módulo, nos enfocaremos en técnicas avanzadas de ingeniería de características (feature engineering) para extraer el máximo valor de la información disponible. Aprenderemos a manejar variables categóricas mediante técnicas como One-Hot Encoding y Label Encoding, permitiendo que los algoritmos matemáticos puedan procesar datos no numéricos.\n\nEl escalado de características es vital para algoritmos basados en distancias como KNN o SVM. Estudiaremos la normalización y la estandarización, entendiendo cuándo aplicar cada una para asegurar que ninguna característica domine sobre las otras por el simple hecho de tener magnitudes diferentes. También profundizaremos en el manejo de outliers, decidiendo cuándo eliminarlos, transformarlos o mantenerlos según el contexto del problema.\n\nFinalmente, abordaremos la selección de características para reducir la dimensionalidad y mejorar la eficiencia de los modelos. Utilizaremos técnicas estadísticas y de importancia de variables para quedarnos solo con los datos que realmente aportan poder predictivo. Este proceso no solo acelera el entrenamiento, sino que también hace que los modelos resultantes sean más interpretables y menos propensos a capturar ruido de los datos de entrada.",
        "contentEn": "Data preparation is often the most laborious and critical phase of any data science project. In this module, we will focus on advanced feature engineering techniques to extract maximum value from the available information. We will learn to handle categorical variables using techniques like One-Hot Encoding and Label Encoding, allowing mathematical algorithms to process non-numerical data.\n\nFeature scaling is vital for distance-based algorithms like KNN or SVM. We will study normalization and standardization, understanding when to apply each to ensure that no feature dominates over others simply because it has different magnitudes. We will also delve into handling outliers, deciding when to remove, transform, or keep them based on the context of the problem.\n\nFinally, we will address feature selection to reduce dimensionality and improve model efficiency. We will use statistical and variable importance techniques to keep only the data that really provides predictive power. This process not only speeds up training but also makes the resulting models more interpretable and less prone to capturing noise from input data.",
        "type": "text"
      },
      {
        "title": "Proyecto Final de Análisis",
        "content": "El proyecto final es la culminación de todo el aprendizaje, donde aplicarás el ciclo completo de un proyecto de ciencia de datos a un problema del mundo real. Comenzarás con la definición del problema y la adquisición de un conjunto de datos complejo. Deberás realizar un análisis exploratorio de datos (EDA) exhaustivo para identificar patrones iniciales, tendencias y posibles problemas en la calidad de la información recopilada.\n\nPosteriormente, aplicarás todas las técnicas de limpieza, transformación y preprocesamiento aprendidas para preparar los datos. Implementarás y compararás varios modelos de machine learning, utilizando métricas de evaluación adecuadas como precisión, recall, F1-score o el error cuadrático medio, dependiendo de la naturaleza del problema (clasificación o regresión). Este enfoque riguroso garantiza la elección de la mejor solución técnica.\n\nPara finalizar, presentarás tus hallazgos mediante visualizaciones claras y un informe técnico detallado. Deberás justificar tus decisiones de diseño, explicar las limitaciones del modelo y proponer posibles mejoras futuras. Este proyecto servirá como una pieza clave en tu portafolio profesional, demostrando tu capacidad para transformar datos en bruto en soluciones inteligentes y decisiones estratégicas basadas en evidencia.",
        "contentEn": "The final project is the culmination of all learning, where you will apply the full cycle of a data science project to a real-world problem. You will start with problem definition and the acquisition of a complex dataset. You must perform an exhaustive exploratory data analysis (EDA) to identify initial patterns, trends, and possible issues in the quality of the information collected.\n\nSubsequently, you will apply all the cleaning, transformation, and preprocessing techniques learned to prepare the data. You will implement and compare several machine learning models, using appropriate evaluation metrics like precision, recall, F1-score, or mean squared error, depending on the nature of the problem (classification or regression). This rigorous approach ensures the choice of the best technical solution.\n\nFinally, you will present your findings through clear visualizations and a detailed technical report. You must justify your design decisions, explain the model's limitations, and propose possible future improvements. This project will serve as a key piece in your professional portfolio, demonstrating your ability to transform raw data into intelligent solutions and strategic evidence-based decisions.",
        "type": "text"
      }
    ]
  },
  {
    "translationKey": "JS_ADV",
    "category": "Programming",
    "title": "JavaScript Avanzado",
    "titleEn": "Advanced JavaScript",
    "description": "Domina los conceptos más profundos de JS: Closures, Prototipos y Event Loop.",
    "descriptionEn": "Master deep JS concepts: Closures, Prototypes, and the Event Loop.",
    "coverImage": "https://images.unsplash.com/photo-1579468118864-1b9ea3c0db4a?q=80&w=2070&auto=format&fit=crop",
    "modules": [
      {
        "title": "Contexto de Ejecución y Scope",
        "content": "Entender el contexto de ejecución es el primer paso para dominar JavaScript de forma profesional. Cada vez que ejecutamos código, el motor crea un entorno que gestiona las variables, los objetos y el valor de `this`. Analizaremos las dos fases de este proceso: la fase de creación, donde ocurre el 'hoisting', y la fase de ejecución, donde se asignan los valores reales. Comprender esto evita errores comunes donde las variables parecen estar indefinidas.\n\nEl Scope o ámbito determina la visibilidad de nuestras variables en diferentes partes del código. Estudiaremos el ámbito global, el ámbito de función y el ámbito de bloque introducido con `let` y `const` en ES6. Veremos cómo funciona la cadena de ámbitos (scope chain) para resolver referencias a variables, permitiendo que una función acceda a datos definidos en su entorno exterior de manera predecible y segura.\n\nFinalmente, desmitificaremos el comportamiento de la palabra clave `this`. Su valor no depende de dónde se define una función, sino de cómo se invoca. Aprenderemos las reglas de enlace (binding): enlace por defecto, implícito, explícito mediante `call`, `apply` y `bind`, y el enlace mediante el operador `new`. Este conocimiento es fundamental para la programación orientada a objetos en JavaScript y para evitar comportamientos inesperados en callbacks.",
        "contentEn": "Understanding the execution context is the first step toward professional mastery of JavaScript. Every time code is executed, the engine creates an environment that manages variables, objects, and the value of `this`. We will analyze the two phases of this process: the creation phase, where 'hoisting' occurs, and the execution phase, where real values are assigned. Understanding this prevents common errors where variables appear to be undefined.\n\nScope determines the visibility of our variables in different parts of the code. We will study global scope, function scope, and block scope introduced with `let` and `const` in ES6. We will look at how the scope chain works to resolve variable references, allowing a function to access data defined in its outer environment in a predictable and safe manner.\n\nFinally, we will demystify the behavior of the `this` keyword. Its value does not depend on where a function is defined, but on how it is invoked. We will learn the binding rules: default binding, implicit, explicit via `call`, `apply`, and `bind`, and binding via the `new` operator. This knowledge is fundamental for object-oriented programming in JavaScript and for avoiding unexpected behaviors in callbacks.",
        "type": "text"
      },
      {
        "title": "Closures y Funciones de Orden Superior",
        "content": "Las clausuras (closures) son una de las características más potentes y a veces confusas de JavaScript. Una clausura permite que una función 'recuerde' y acceda a su ámbito léxico incluso cuando se ejecuta fuera de él. Veremos cómo utilizar clausuras para crear variables privadas y encapsular lógica, un patrón fundamental antes de la llegada de los módulos oficiales de ES6 y que sigue siendo vital en el desarrollo moderno de bibliotecas.\n\nLas funciones de orden superior son aquellas que reciben funciones como argumentos o retornan funciones como resultado. Esta capacidad permite un estilo de programación funcional muy expresivo. Estudiaremos métodos integrados como `map`, `filter` y `reduce`, aprendiendo a procesar colecciones de datos de forma declarativa, lo que resulta en un código más limpio, fácil de testear y menos propenso a errores laterales que los bucles `for` tradicionales.\n\nTambién exploraremos el concepto de 'Currying' y composición de funciones. Estas técnicas permiten transformar funciones complejas en una serie de funciones más simples y reutilizables. Al dominar las funciones de orden superior, el estudiante podrá escribir código mucho más modular y aprovechar al máximo la naturaleza dinámica de JavaScript para crear abstracciones poderosas y elegantes.",
        "contentEn": "Closures are one of JavaScript's most powerful and sometimes confusing features. A closure allows a function to 'remember' and access its lexical scope even when it is executed outside of it. We will look at how to use closures to create private variables and encapsulate logic, a fundamental pattern before the arrival of official ES6 modules that remains vital in modern library development.\n\nHigher-order functions are those that receive functions as arguments or return functions as a result. This capability allows for a very expressive functional programming style. We will study built-in methods like `map`, `filter`, and `reduce`, learning to process data collections declaratively, which results in cleaner code that is easier to test and less prone to side effects than traditional `for` loops.\n\nWe will also explore the concepts of Currying and function composition. These techniques allow transforming complex functions into a series of simpler, reusable functions. By mastering higher-order functions, the student will be able to write much more modular code and take full advantage of JavaScript's dynamic nature to create powerful and elegant abstractions.",
        "type": "text"
      },
      {
        "title": "Prototipos y Herencia",
        "content": "A diferencia de lenguajes como Java o C++, JavaScript utiliza un modelo de herencia basado en prototipos. Cada objeto tiene un enlace interno a otro objeto llamado su prototipo, del cual hereda propiedades y métodos. Entender la 'cadena de prototipos' es esencial para optimizar el uso de memoria, ya que permite que múltiples instancias de un objeto compartan los mismos métodos en lugar de duplicarlos innecesariamente.\n\nAnalizaremos cómo funcionan las funciones constructoras y la propiedad `.prototype`. Veremos cómo se realizaba la herencia antes de ES6 y cómo las clases modernas (`class`) son en realidad 'azúcar sintáctico' sobre el mismo sistema de prototipos. Es crucial entender qué sucede 'bajo el capó' cuando usamos la palabra clave `extends` para poder depurar comportamientos extraños en jerarquías de objetos complejas.\n\nFinalmente, exploraremos técnicas avanzadas como la delegación de comportamiento y la creación de objetos mediante `Object.create()`. Aprenderemos a distinguir entre herencia de clases y composición de objetos, entendiendo por qué en JavaScript a menudo es preferible componer comportamientos pequeños que crear jerarquías rígidas y profundas. Al finalizar este módulo, el alumno tendrá un control total sobre la estructura y reutilización de código en sus aplicaciones.",
        "contentEn": "Unlike languages like Java or C++, JavaScript uses a prototype-based inheritance model. Every object has an internal link to another object called its prototype, from which it inherits properties and methods. Understanding the 'prototype chain' is essential for optimizing memory usage, as it allows multiple instances of an object to share the same methods instead of unnecessarily duplicating them.\n\nWe will analyze how constructor functions and the `.prototype` property work. We will see how inheritance was performed before ES6 and how modern classes (`class`) are actually 'syntactic sugar' over the same prototype system. It is crucial to understand what happens 'under the hood' when we use the `extends` keyword to be able to debug strange behaviors in complex object hierarchies.\n\nFinally, we will explore advanced techniques like behavior delegation and object creation using `Object.create()`. We will learn to distinguish between class inheritance and object composition, understanding why in JavaScript it is often preferable to compose small behaviors rather than create rigid and deep hierarchies. By the end of this module, the student will have total control over code structure and reuse in their applications.",
        "type": "text"
      },
      {
        "title": "Asincronía y Event Loop",
        "content": "JavaScript es un lenguaje monohilo, lo que significa que solo puede ejecutar una tarea a la vez. Sin embargo, su capacidad para manejar operaciones asíncronas como peticiones de red o temporizadores es asombrosa gracias al Event Loop. Estudiaremos cómo interactúan la pila de llamadas (call stack), la API del navegador (Web APIs), la cola de tareas (task queue) y la cola de microtareas (microtask queue).\n\nComprender la prioridad entre tareas y microtareas es vital para predecir el orden de ejecución exacto de nuestro código. Veremos por qué las promesas tienen prioridad sobre funciones como `setTimeout` y cómo esto afecta al rendimiento y a la capacidad de respuesta de la interfaz de usuario. Aprenderemos a evitar el bloqueo del hilo principal, asegurando que nuestras aplicaciones sigan siendo fluidas incluso durante procesos intensivos.\n\nTambién abordaremos los riesgos de las condiciones de carrera y cómo el modelo de concurrencia de JavaScript ayuda a evitarlos. Al desmitificar el Event Loop, el estudiante dejará de ver la asincronía como algo mágico y empezará a escribir código asíncrono mucho más robusto, consciente de cómo el motor de JavaScript gestiona los recursos y el tiempo de ejecución.",
        "contentEn": "JavaScript is a single-threaded language, meaning it can only execute one task at a time. However, its ability to handle asynchronous operations like network requests or timers is amazing thanks to the Event Loop. We will study how the call stack, Web APIs, task queue, and microtask queue interact.\n\nUnderstanding the priority between tasks and microtasks is vital for predicting the exact execution order of our code. We will see why promises have priority over functions like `setTimeout` and how this affects UI performance and responsiveness. We will learn to avoid blocking the main thread, ensuring our applications remain fluid even during intensive processes.\n\nWe will also address the risks of race conditions and how JavaScript's concurrency model helps avoid them. By demystifying the Event Loop, the student will stop seeing asynchrony as something magical and start writing much more robust asynchronous code, aware of how the JavaScript engine manages resources and execution time.",
        "type": "text"
      },
      {
        "title": "Promesas y Async/Await",
        "content": "Las Promesas revolucionaron la forma en que manejamos la asincronía, reemplazando el antiguo 'callback hell' por una estructura lineal y fácil de seguir. Estudiaremos los estados de una promesa: pendiente, resuelta y rechazada. Aprenderemos a encadenar promesas mediante `.then()` y `.catch()`, y cómo utilizar `Promise.all()` y `Promise.race()` para gestionar múltiples operaciones concurrentes de manera coordinada.\n\nCon la llegada de `async/await`, la escritura de código asíncrono se volvió casi indistinguible de la síncrona en términos de legibilidad. Profundizaremos en esta sintaxis, aprendiendo a manejar errores mediante bloques `try/catch` de forma elegante. Veremos casos de uso reales, como la orquestación de múltiples peticiones a una API donde el resultado de una depende de la anterior, optimizando el flujo de datos.\n\nFinalmente, analizaremos las mejores prácticas para evitar errores comunes, como el olvido del `await` dentro de bucles o la creación de cuellos de botella innecesarios. El dominio de las promesas y async/await es una habilidad obligatoria para cualquier desarrollador web moderno, ya que es la base para interactuar con cualquier servicio externo o base de datos de forma eficiente.",
        "contentEn": "Promises revolutionized how we handle asynchrony, replacing the old 'callback hell' with a linear and easy-to-follow structure. We will study the states of a promise: pending, resolved, and rejected. We will learn to chain promises using `.then()` and `.catch()`, and how to use `Promise.all()` and `Promise.race()` to manage multiple concurrent operations coordinately.\n\nWith the arrival of `async/await`, writing asynchronous code became almost indistinguishable from synchronous code in terms of readability. We will delve into this syntax, learning to handle errors using `try/catch` blocks elegantly. We will look at real use cases, such as orchestrating multiple API requests where the result of one depends on the previous one, optimizing data flow.\n\nFinally, we will analyze best practices to avoid common mistakes, such as forgetting `await` inside loops or creating unnecessary bottlenecks. Mastering promises and async/await is a mandatory skill for any modern web developer, as it is the basis for interacting with any external service or database efficiently.",
        "type": "text"
      },
      {
        "title": "Patrones de Diseño en JS",
        "content": "Los patrones de diseño son soluciones probadas a problemas comunes en el desarrollo de software. En este módulo, adaptaremos estos patrones clásicos a las particularidades de JavaScript. Comenzaremos con el patrón Singleton, útil para gestionar estados globales únicos como configuraciones de la app, y el patrón Factory, que permite crear objetos complejos sin exponer la lógica de instanciación.\n\nExploraremos en profundidad el patrón Observador (Observer), que es la base de la mayoría de los frameworks modernos y de la comunicación basada en eventos. Aprenderemos a implementar un sistema de publicación/suscripción (Pub/Sub) para desacoplar componentes, permitiendo que partes independientes de la aplicación se comuniquen entre sí de forma limpia y mantenible.\n\nTambién veremos patrones estructurales como el Decorador, para añadir funcionalidades a objetos de forma dinámica, y el patrón Módulo, esencial para organizar el código antes de los módulos nativos. Aplicar estos patrones correctamente no solo hace que el código sea más legible para otros desarrolladores, sino que también facilita enormemente el mantenimiento y la escalabilidad de proyectos a largo plazo.",
        "contentEn": "Design patterns are proven solutions to common problems in software development. In this module, we will adapt these classic patterns to the particularities of JavaScript. We will start with the Singleton pattern, useful for managing unique global states like app configurations, and the Factory pattern, which allows creating complex objects without exposing instantiation logic.\n\nWe will explore in depth the Observer pattern, which is the basis of most modern frameworks and event-based communication. We will learn to implement a publish/subscribe (Pub/Sub) system to decouple components, allowing independent parts of the application to communicate with each other cleanly and maintainably.\n\nWe will also see structural patterns like the Decorator, to add functionality to objects dynamically, and the Module pattern, essential for organizing code before native modules. Applying these patterns correctly not only makes code more readable for other developers but also greatly facilitates maintenance and scalability of long-term projects.",
        "type": "text"
      },
      {
        "title": "Optimización de Rendimiento",
        "content": "Escribir código que funcione es el primer paso, pero escribir código eficiente es lo que define a un desarrollador senior. En este módulo, nos enfocaremos en la optimización del rendimiento tanto en el motor V8 como en el navegador. Estudiaremos técnicas como la memoización para evitar cálculos repetitivos costosos, almacenando los resultados de funciones puras en caché para un acceso instantáneo.\n\nAnalizaremos cómo JavaScript gestiona la memoria y cómo evitar los 'memory leaks' (fugas de memoria). Aprenderemos a identificar referencias circulares no deseadas, el uso incorrecto de variables globales y cómo los 'closures' pueden retener memoria innecesariamente. Utilizaremos las herramientas de desarrollo del navegador (Chrome DevTools) para auditar el uso de la memoria y el tiempo de ejecución de nuestras funciones.\n\nFinalmente, abordaremos técnicas de optimización en el DOM, como el 'debounce' y 'throttle' para controlar la frecuencia de ejecución de eventos como el scroll o el cambio de tamaño de ventana. También exploraremos el concepto de 'Lazy Loading' y cómo dividir nuestro código (code splitting) para cargar solo lo necesario. Estas optimizaciones son críticas para ofrecer una experiencia de usuario rápida y fluida en dispositivos con recursos limitados.",
        "contentEn": "Writing code that works is the first step, but writing efficient code is what defines a senior developer. In this module, we will focus on performance optimization both in the V8 engine and in the browser. We will study techniques like memoization to avoid costly repetitive calculations, caching the results of pure functions for instant access.\n\nWe will analyze how JavaScript manages memory and how to avoid 'memory leaks'. We will learn to identify unwanted circular references, incorrect use of global variables, and how closures can unnecessarily retain memory. We will use browser development tools (Chrome DevTools) to audit memory usage and execution time of our functions.\n\nFinally, we will address DOM optimization techniques, such as 'debounce' and 'throttle' to control the execution frequency of events like scroll or window resizing. We will also explore the concept of 'Lazy Loading' and how to split our code (code splitting) to load only what is necessary. These optimizations are critical for providing a fast and fluid user experience on devices with limited resources.",
        "type": "text"
      },
      {
        "title": "Proyecto: Framework Vanilla JS",
        "content": "Para consolidar todos los conocimientos avanzados, construiremos nuestro propio framework reactivo desde cero utilizando JavaScript puro (Vanilla JS). El objetivo no es reemplazar herramientas como React o Vue, sino entender profundamente cómo funcionan internamente. Implementaremos un sistema de 'Virtual DOM' simplificado que detecte cambios en el estado y actualice la interfaz de forma eficiente.\n\nCrearemos un sistema de gestión de estado centralizado similar a Redux o Pinia, utilizando patrones como el Observador y aprovechando las clausuras para mantener la integridad de los datos. Aprenderemos a manejar el ruteo de la aplicación en el lado del cliente (Client-Side Routing) interceptando la navegación y renderizando los componentes correspondientes sin recargar la página.\n\nEl proyecto final incluirá la integración de todos los conceptos: contextos de ejecución, prototipos para la herencia de componentes, asincronía para peticiones de datos y patrones de diseño para una arquitectura limpia. Al finalizar, habrás demostrado que posees un conocimiento profundo de JavaScript, capaz de crear soluciones técnicas complejas y personalizadas sin depender ciegamente de librerías externas.",
        "contentEn": "To consolidate all advanced knowledge, we will build our own reactive framework from scratch using pure JavaScript (Vanilla JS). The goal is not to replace tools like React or Vue, but to deeply understand how they work internally. We will implement a simplified 'Virtual DOM' system that detects state changes and updates the interface efficiently.\n\nWe will create a centralized state management system similar to Redux or Pinia, using patterns like the Observer and leveraging closures to maintain data integrity. We will learn to handle client-side routing by intercepting navigation and rendering the corresponding components without reloading the page.\n\nThe final project will include the integration of all concepts: execution contexts, prototypes for component inheritance, asynchrony for data requests, and design patterns for a clean architecture. Upon completion, you will have demonstrated a deep understanding of JavaScript, capable of creating complex and customized technical solutions without blindly depending on external libraries.",
        "type": "text"
      }
    ]
  },
  {
    "translationKey": "CYBER",
    "category": "Cybersecurity",
    "title": "Ciberseguridad Pro",
    "titleEn": "Cybersecurity Pro",
    "description": "Aprende a proteger infraestructuras críticas y responder ante incidentes.",
    "descriptionEn": "Learn to protect critical infrastructure and respond to incidents.",
    "coverImage": "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2070&auto=format&fit=crop",
    "modules": [
      {
        "title": "Fundamentos de Ciberseguridad",
        "content": "La ciberseguridad es una disciplina crítica en la era digital, fundamentada en la tríada CIA: Confidencialidad, Integridad y Disponibilidad. En este módulo introductorio, analizaremos estos pilares y cómo forman la base de cualquier estrategia de defensa robusta. Exploraremos el panorama global de amenazas actuales, desde el malware convencional hasta los ataques de ingeniería social altamente sofisticados que explotan la psicología humana.\n\nEntender la mentalidad de un atacante es esencial para defenderse. Estudiaremos la diferencia entre 'hacking' ético y actividades maliciosas, así como los diferentes tipos de actores de amenazas: desde 'hacktivistas' hasta grupos respaldados por estados. También introduciremos el concepto de 'defensa en profundidad', una estrategia que utiliza múltiples capas de seguridad para proteger los activos más valiosos de una organización.\n\nFinalmente, repasaremos los marcos de trabajo internacionales como NIST e ISO 27001, que proporcionan directrices estandarizadas para la gestión de riesgos de seguridad. Al concluir este módulo, el estudiante tendrá una visión clara de los desafíos de seguridad modernos y la importancia de una postura proactiva y ética en la protección de la información en entornos corporativos y personales.",
        "contentEn": "Cybersecurity is a critical discipline in the digital age, grounded in the CIA triad: Confidentiality, Integrity, and Availability. In this introductory module, we will analyze these pillars and how they form the basis of any robust defense strategy. We will explore the current global threat landscape, from conventional malware to highly sophisticated social engineering attacks that exploit human psychology.\n\nUnderstanding an attacker's mindset is essential for defense. We will study the difference between ethical hacking and malicious activities, as well as the different types of threat actors: from hacktivists to state-sponsored groups. We will also introduce the concept of 'defense in depth', a strategy that uses multiple layers of security to protect an organization's most valuable assets.\n\nFinally, we will review international frameworks such as NIST and ISO 27001, which provide standardized guidelines for security risk management. Upon completion of this module, the student will have a clear vision of modern security challenges and the importance of a proactive and ethical stance in protecting information in corporate and personal environments.",
        "type": "text"
      },
      {
        "title": "Redes y Protocolos Seguros",
        "content": "Las redes son el sistema circulatorio de la información, pero también el principal vector de ataque. En este módulo, profundizaremos en el modelo OSI y la arquitectura de protocolos TCP/IP desde una perspectiva de seguridad. Analizaremos vulnerabilidades críticas en protocolos fundamentales como DNS, HTTP y protocolos de enrutamiento, y cómo estas pueden ser explotadas para interceptar o manipular el tráfico de datos.\n\nImplementaremos estrategias de defensa perimetral utilizando firewalls de próxima generación (NGFW) y sistemas de detección y prevención de intrusiones (IDS/IPS). Aprenderemos a diseñar arquitecturas de red segmentadas, utilizando zonas desmilitarizadas (DMZ) y redes virtuales privadas (VPN) para aislar servicios críticos y asegurar las comunicaciones remotas en un mundo donde el trabajo desde cualquier lugar es la norma.\n\nTambién exploraremos el análisis de tráfico mediante herramientas como Wireshark para identificar patrones sospechosos y exfiltración de datos. El dominio de la seguridad en redes permite a los profesionales identificar brechas antes de que sean explotadas, convirtiéndose en guardianes de la infraestructura que sostiene los servicios digitales modernos.",
        "contentEn": "Networks are the circulatory system of information, but also the primary attack vector. In this module, we will delve into the OSI model and TCP/IP protocol architecture from a security perspective. We will analyze critical vulnerabilities in fundamental protocols such as DNS, HTTP, and routing protocols, and how these can be exploited to intercept or manipulate data traffic.\n\nWe will implement perimeter defense strategies using next-generation firewalls (NGFW) and intrusion detection and prevention systems (IDS/IPS). We will learn to design segmented network architectures, using demilitarized zones (DMZ) and virtual private networks (VPN) to isolate critical services and secure remote communications in a world where working from anywhere is the norm.\n\nWe will also explore traffic analysis using tools like Wireshark to identify suspicious patterns and data exfiltration. Mastering network security allows professionals to identify breaches before they are exploited, becoming guardians of the infrastructure that sustains modern digital services.",
        "type": "text"
      },
      {
        "title": "Criptografía y Autenticación",
        "content": "La criptografía es la ciencia de proteger la información mediante su transformación en formatos ilegibles para personas no autorizadas. Estudiaremos la diferencia entre criptografía simétrica (clave única) y asimétrica (par de claves pública/privada), analizando algoritmos estándar de la industria como AES y RSA. Entenderemos cómo estas técnicas aseguran no solo la confidencialidad, sino también la autenticidad y el no repudio mediante firmas digitales.\n\nLa gestión de identidades y accesos (IAM) es el proceso de asegurar que las personas adecuadas tengan acceso a los recursos adecuados en el momento adecuado. Analizaremos sistemas de autenticación robustos, yendo más allá de las contraseñas tradicionales para implementar Autenticación de Múltiple Factor (MFA) y Single Sign-On (SSO). Veremos cómo el protocolo OAuth2 y OpenID Connect gestionan la autorización en aplicaciones web modernas.\n\nAdemás, abordaremos la infraestructura de clave pública (PKI) y el papel de las autoridades de certificación en la confianza de Internet. Aprenderemos a implementar certificados SSL/TLS para asegurar el tráfico web. Este módulo proporciona las herramientas matemáticas y lógicas para construir sistemas donde la identidad y la integridad de los datos sean inexpugnables.",
        "contentEn": "Cryptography is the science of protecting information by transforming it into unreadable formats for unauthorized persons. We will study the difference between symmetric (single key) and asymmetric (public/private key pair) cryptography, analyzing industry-standard algorithms such as AES and RSA. We will understand how these techniques ensure not only confidentiality but also authenticity and non-repudiation through digital signatures.\n\nIdentity and Access Management (IAM) is the process of ensuring that the right people have access to the right resources at the right time. We will analyze robust authentication systems, going beyond traditional passwords to implement Multi-Factor Authentication (MFA) and Single Sign-On (SSO). We will see how the OAuth2 protocol and OpenID Connect manage authorization in modern web applications.\n\nAdditionally, we will address public key infrastructure (PKI) and the role of certificate authorities in Internet trust. We will learn to implement SSL/TLS certificates to secure web traffic. This module provides the mathematical and logical tools to build systems where identity and data integrity are impregnable.",
        "type": "text"
      },
      {
        "title": "Hacking Ético y Pentesting",
        "content": "El hacking ético es el proceso de identificar vulnerabilidades de manera autorizada para mejorar la seguridad. Seguiremos las fases estándar de un pentesting: reconocimiento (pasivo y activo), escaneo de vulnerabilidades, ganancia de acceso, mantenimiento de acceso y limpieza de huellas. Utilizaremos herramientas como Nmap, Metasploit y Burp Suite de forma ética y profesional para auditar sistemas reales.\n\nAnalizaremos las debilidades más comunes en sistemas operativos y configuraciones de red. Aprenderemos a realizar pruebas de penetración tanto internas como externas, entendiendo los diferentes enfoques: caja blanca (conocimiento total del sistema), caja gris (conocimiento parcial) y caja negra (ningún conocimiento previo). La clave del éxito en este módulo es la metodología y la capacidad de documentar los hallazgos de forma técnica.\n\nEs fundamental destacar la importancia del reporte final. Un pentester no solo encuentra fallos, sino que propone soluciones de remediación priorizadas por riesgo. Al finalizar, el estudiante será capaz de realizar auditorías de seguridad básicas, proporcionando un valor inmenso a las organizaciones al descubrir y mitigar riesgos antes de que lo haga un atacante real.",
        "contentEn": "Ethical hacking is the process of identifying vulnerabilities in an authorized manner to improve security. We will follow the standard phases of a pentesting: reconnaissance (passive and active), vulnerability scanning, gaining access, maintaining access, and covering tracks. We will use tools like Nmap, Metasploit, and Burp Suite in an ethical and professional manner to audit real systems.\n\nWe will analyze common weaknesses in operating systems and network configurations. We will learn to perform both internal and external penetration tests, understanding different approaches: white box (total system knowledge), gray box (partial knowledge), and black box (no prior knowledge). The key to success in this module is methodology and the ability to document findings technically.\n\nIt is essential to highlight the importance of the final report. A pentester not only finds flaws but proposes remediation solutions prioritized by risk. Upon completion, the student will be able to perform basic security audits, providing immense value to organizations by discovering and mitigating risks before a real attacker does.",
        "type": "text"
      },
      {
        "title": "Seguridad en Aplicaciones Web",
        "content": "Las aplicaciones web son objetivos constantes debido a su exposición pública y complejidad. En este módulo, utilizaremos el OWASP Top 10 como guía para identificar las vulnerabilidades más críticas. Estudiaremos en profundidad la inyección SQL, el Cross-Site Scripting (XSS) y la rotura de control de acceso, aprendiendo no solo cómo se ejecutan, sino cómo programar de forma defensiva para evitarlas.\n\nExploraremos el uso de proxies de intercepción para analizar las peticiones y respuestas HTTP en tiempo real. Aprenderemos a identificar fallos en la lógica de negocio y configuraciones de seguridad por defecto que podrían exponer datos sensibles. También introduciremos el concepto de seguridad en APIs, fundamental en la arquitectura de microservicios moderna donde la superficie de ataque se multiplica.\n\nImplementaremos medidas correctivas como la sanitización de entradas, el uso de cabeceras de seguridad (CSP, HSTS) y el manejo seguro de sesiones y cookies. La seguridad en aplicaciones web es una responsabilidad compartida entre desarrolladores y expertos en seguridad, y este módulo proporciona el lenguaje común necesario para construir software que sea seguro por diseño.",
        "contentEn": "Web applications are constant targets due to their public exposure and complexity. In this module, we will use the OWASP Top 10 as a guide to identify the most critical vulnerabilities. We will study in depth SQL injection, Cross-Site Scripting (XSS), and broken access control, learning not only how they are executed but how to program defensively to avoid them.\n\nWe will explore the use of interception proxies to analyze HTTP requests and responses in real-time. We will learn to identify flaws in business logic and default security configurations that could expose sensitive data. We will also introduce the concept of API security, fundamental in modern microservices architecture where the attack surface is multiplied.\n\nWe will implement corrective measures such as input sanitization, the use of security headers (CSP, HSTS), and secure session and cookie handling. Web application security is a shared responsibility between developers and security experts, and this module provides the common language necessary to build software that is secure by design.",
        "type": "text"
      },
      {
        "title": "Gestión de Incidentes",
        "content": "Ningún sistema es 100% invulnerable, por lo que la capacidad de respuesta es vital. La gestión de incidentes se centra en detectar, contener y recuperarse de ataques activos. Estudiaremos las fases del ciclo de vida de un incidente: preparación, identificación, contención, erradicación, recuperación y lecciones aprendidas. Aprenderemos a crear equipos de respuesta a incidentes (CSIRT) efectivos.\n\nLa informática forense es la rama encargada de recolectar y analizar evidencia digital tras un ataque. Aprenderemos a preservar la cadena de custodia para que la evidencia sea válida legalmente. Utilizaremos técnicas de análisis de memoria volátil y examen de sistemas de archivos para reconstruir las acciones de un atacante y determinar el alcance real de la brecha de seguridad.\n\nFinalmente, analizaremos la importancia de los planes de continuidad del negocio (BCP) y recuperación ante desastres (DRP). Veremos cómo realizar un análisis post-mortem para fortalecer las defensas futuras. Al concluir el módulo, estarás preparado para actuar bajo presión, minimizando el impacto económico y de reputación de un ciberataque en una organización.",
        "contentEn": "No system is 100% invulnerable, so response capacity is vital. Incident management focuses on detecting, containing, and recovering from active attacks. We will study the phases of an incident lifecycle: preparation, identification, containment, eradication, recovery, and lessons learned. We will learn to create effective incident response teams (CSIRT).\n\nDigital forensics is the branch in charge of collecting and analyzing digital evidence after an attack. We will learn to preserve the chain of custody so that evidence is legally valid. We will use volatile memory analysis techniques and file system examination to reconstruct an attacker's actions and determine the real extent of the security breach.\n\nFinally, we will analyze the importance of business continuity plans (BCP) and disaster recovery plans (DRP). We will see how to perform post-mortem analysis to strengthen future defenses. Upon completion of the module, you will be prepared to act under pressure, minimizing the economic and reputational impact of a cyberattack on an organization.",
        "type": "text"
      },
      {
        "title": "Cumplimiento y Normativas",
        "content": "La ciberseguridad no es solo técnica; también es legal y normativa. Analizaremos las leyes de protección de datos más importantes a nivel global, como el GDPR en Europa y otras leyes regionales de privacidad. Entenderemos las obligaciones legales de las empresas al manejar datos de usuarios y las graves consecuencias legales de las brechas de información no reportadas adecuadamente.\n\nEstudiaremos los marcos de cumplimiento y estándares de la industria como PCI-DSS para el sector de pagos, HIPAA para salud y SOC2 para servicios en la nube. Aprenderemos a realizar auditorías de cumplimiento y a gestionar el riesgo de terceros, asegurando que los proveedores también cumplan con los niveles de seguridad requeridos por la organización.\n\nTambién abordaremos la ética profesional en ciberseguridad, incluyendo los acuerdos de confidencialidad y los límites legales de la investigación de seguridad. Este módulo proporciona la estructura necesaria para que un profesional de seguridad pueda trabajar dentro de la legalidad y ayudar a su organización a navegar el complejo panorama regulatorio internacional, convirtiendo el cumplimiento en una ventaja competitiva.",
        "contentEn": "Cybersecurity is not just technical; it is also legal and regulatory. We will analyze the most important data protection laws globally, such as GDPR in Europe and other regional privacy laws. We will understand the legal obligations of companies when handling user data and the serious legal consequences of improperly reported information breaches.\n\nWe will study compliance frameworks and industry standards such as PCI-DSS for the payments sector, HIPAA for healthcare, and SOC2 for cloud services. We will learn to perform compliance audits and manage third-party risk, ensuring that providers also meet the security levels required by the organization.\n\nWe will also address professional ethics in cybersecurity, including non-disclosure agreements and the legal limits of security research. This module provides the structure necessary for a security professional to work within the law and help their organization navigate the complex international regulatory landscape, turning compliance into a competitive advantage.",
        "type": "text"
      },
      {
        "title": "Auditoría de Seguridad Final",
        "content": "El curso culmina con una auditoría de seguridad integral en un entorno simulado controlado pero altamente realista. En este proyecto final, deberás aplicar todas las técnicas aprendidas: desde el reconocimiento de red hasta el análisis de vulnerabilidades web y la evaluación de políticas de acceso. Deberás actuar como un consultor de seguridad profesional encargado de evaluar la postura defensiva de una infraestructura completa.\n\nEl objetivo es identificar múltiples fallos de seguridad, explotarlos de forma controlada para demostrar su impacto y documentar todo el proceso. Deberás priorizar los hallazgos basándote en marcos de evaluación de riesgo como CVSS. No se trata solo de encontrar bugs, sino de entender cómo interactúan las diferentes debilidades para formar cadenas de ataque complejas.\n\nPara finalizar, entregarás un informe técnico y un resumen ejecutivo dirigido a la gerencia. Deberás proponer un plan de remediación detallado, incluyendo cambios en la configuración, actualizaciones de software y formación para los usuarios. Este proyecto es la prueba definitiva de tus habilidades, demostrando que estás listo para enfrentar los desafíos reales de la ciberseguridad en el mundo profesional.",
        "contentEn": "The course culminates with a comprehensive security audit in a controlled but highly realistic simulated environment. In this final project, you must apply all the techniques learned: from network reconnaissance to web vulnerability analysis and access policy evaluation. You will act as a professional security consultant tasked with assessing the defensive posture of a complete infrastructure.\n\nThe goal is to identify multiple security flaws, exploit them in a controlled manner to demonstrate their impact, and document the entire process. You must prioritize findings based on risk assessment frameworks like CVSS. It is not just about finding bugs but understanding how different weaknesses interact to form complex attack chains.\n\nFinally, you will deliver a technical report and an executive summary directed at management. You must propose a detailed remediation plan, including configuration changes, software updates, and user training. This project is the ultimate test of your skills, demonstrating that you are ready to face real-world cybersecurity challenges in the professional world.",
        "type": "text"
      }
    ]
  },
  {
    "translationKey": "MICRO",
    "category": "Programming",
    "title": "Arquitectura de Microservicios",
    "titleEn": "Microservices Architecture",
    "description": "Diseña sistemas escalables y resilientes usando microservicios.",
    "descriptionEn": "Design scalable and resilient systems using microservices.",
    "coverImage": "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?q=80&w=2069&auto=format&fit=crop",
    "modules": [
      {
        "title": "Monolitos vs Microservicios",
        "content": "La transición de arquitecturas monolíticas a microservicios es uno de los cambios más profundos en el desarrollo de software moderno. En un monolito, todas las funcionalidades comparten la misma base de código y base de datos, lo que facilita el desarrollo inicial pero complica el escalado y la agilidad a medida que el sistema crece. Los microservicios descomponen la aplicación en servicios pequeños, independientes y especializados que se comunican a través de la red.\n\nAnalizaremos las ventajas clave: escalabilidad independiente de componentes, libertad tecnológica (cada servicio puede usar el lenguaje o BD más adecuado) y mayor resiliencia (un fallo en un servicio no necesariamente tumba todo el sistema). Sin embargo, también exploraremos los desafíos: mayor complejidad operativa, consistencia de datos eventual y la dificultad de depurar sistemas distribuidos. Esta comparativa es vital para decidir cuándo es realmente beneficioso adoptar esta arquitectura.\n\nFinalmente, introduciremos los principios de 'The Twelve-Factor App', un conjunto de mejores prácticas para construir aplicaciones modernas y escalables en la nube. Al concluir este módulo, el estudiante entenderá por qué y cómo las grandes empresas tecnológicas han migrado hacia este modelo y estará preparado para identificar los límites lógicos de una aplicación para su descomposición.",
        "contentEn": "The transition from monolithic architectures to microservices is one of the most profound changes in modern software development. In a monolith, all functionalities share the same codebase and database, which facilitates initial development but complicates scaling and agility as the system grows. Microservices decompose the application into small, independent, and specialized services that communicate over the network.\n\nWe will analyze the key advantages: independent scalability of components, technological freedom (each service can use the most appropriate language or DB), and increased resilience (a failure in one service does not necessarily bring down the entire system). However, we will also explore the challenges: increased operational complexity, eventual data consistency, and the difficulty of debugging distributed systems. This comparison is vital for deciding when it is actually beneficial to adopt this architecture.\n\nFinally, we will introduce the 'The Twelve-Factor App' principles, a set of best practices for building modern and scalable cloud applications. By the end of this module, the student will understand why and how large tech companies have migrated to this model and will be prepared to identify the logical boundaries of an application for its decomposition.",
        "type": "text"
      },
      {
        "title": "Diseño de Servicios y Bounded Contexts",
        "content": "El diseño de microservicios exitosos comienza con una correcta delimitación de responsabilidades. Utilizaremos Domain-Driven Design (DDD) como herramienta principal para identificar los 'Bounded Contexts' (contextos delimitados). Esto nos permite asegurar que cada microservicio represente un dominio de negocio claro y evitar el acoplamiento excesivo, donde los cambios en un servicio obligan a modificar muchos otros.\n\nEstudiaremos los patrones de descomposición: por capacidad de negocio y por subdominio. Aprenderemos a definir APIs claras y contratos estables para la comunicación entre servicios. Veremos cómo el diseño orientado al dominio facilita la autonomía de los equipos de desarrollo, ya que cada equipo puede ser dueño de un servicio completo desde la lógica de negocio hasta la persistencia, acelerando el ciclo de entrega de valor.\n\nTambién abordaremos el concepto de 'servicios compartidos' y por qué deben evitarse o manejarse con extrema precaución para no crear 'monolitos distribuidos'. Este módulo es fundamental para sentar una base estructural sólida que prevenga la complejidad innecesaria y asegure que el sistema sea fácil de mantener y evolucionar a medida que los requisitos del negocio cambien.",
        "contentEn": "Successful microservices design begins with a correct delimitation of responsibilities. We will use Domain-Driven Design (DDD) as the primary tool for identifying 'Bounded Contexts'. This allows us to ensure that each microservice represents a clear business domain and avoid excessive coupling, where changes in one service force modifications to many others.\n\nWe will study decomposition patterns: by business capability and by subdomain. We will learn to define clear APIs and stable contracts for communication between services. We will see how domain-oriented design facilitates autonomy for development teams, as each team can own a complete service from business logic to persistence, accelerating the value delivery cycle.\n\nWe will also address the concept of 'shared services' and why they should be avoided or handled with extreme caution to not create 'distributed monoliths'. This module is fundamental for laying a solid structural foundation that prevents unnecessary complexity and ensures the system is easy to maintain and evolve as business requirements change.",
        "type": "text"
      },
      {
        "title": "Comunicación: REST y Mensajería",
        "content": "En una arquitectura distribuida, la comunicación es el corazón del sistema. Exploraremos la comunicación sincrónica mediante APIs REST y gRPC, entendiendo cuándo la baja latencia es crítica y cuándo el acoplamiento temporal puede ser un problema. Veremos cómo diseñar interfaces robustas y cómo manejar fallos de red mediante reintentos (retries) y límites de tiempo (timeouts).\n\nProfundizaremos en la comunicación asíncrona utilizando brokers de mensajería como RabbitMQ o Apache Kafka. Este modelo permite un desacoplamiento total entre el productor y el consumidor de la información, mejorando enormemente la resiliencia y la escalabilidad. Aprenderemos patrones como 'Event Sourcing' y 'CQRS' para gestionar flujos de datos complejos y mantener la consistencia entre servicios sin bloquear hilos de ejecución.\n\nFinalmente, compararemos protocolos como JSON, Protocol Buffers y Avro para la serialización de mensajes, analizando su impacto en el rendimiento y la compatibilidad entre versiones. Al finalizar este módulo, serás capaz de elegir la estrategia de comunicación adecuada para cada escenario, equilibrando velocidad, fiabilidad y complejidad técnica.",
        "contentEn": "In a distributed architecture, communication is the heart of the system. We will explore synchronous communication through REST APIs and gRPC, understanding when low latency is critical and when temporal coupling can be a problem. We will see how to design robust interfaces and how to handle network failures through retries and timeouts.\n\nWe will delve into asynchronous communication using messaging brokers like RabbitMQ or Apache Kafka. This model allows for total decoupling between the producer and the consumer of information, greatly improving resilience and scalability. We will learn patterns like 'Event Sourcing' and 'CQRS' to manage complex data flows and maintain consistency between services without blocking execution threads.\n\nFinally, we will compare protocols like JSON, Protocol Buffers, and Avro for message serialization, analyzing their impact on performance and compatibility between versions. By the end of this module, you will be able to choose the appropriate communication strategy for each scenario, balancing speed, reliability, and technical complexity.",
        "type": "text"
      },
      {
        "title": "Service Discovery y API Gateways",
        "content": "A medida que el número de servicios crece, gestionarlos de forma manual se vuelve imposible. El 'Service Discovery' permite que los servicios se localicen entre sí de forma dinámica en entornos donde las direcciones IP cambian constantemente debido al escalado o despliegue en la nube. Veremos herramientas como Consul o el descubrimiento integrado en Kubernetes para mantener un registro actualizado de las instancias disponibles.\n\nEl patrón 'API Gateway' actúa como el único punto de entrada para los clientes externos. Analizaremos cómo centraliza funciones críticas como el ruteo de peticiones, la terminación SSL, la autenticación y la limitación de tasa (rate limiting). Esto simplifica enormemente el desarrollo del lado del cliente, ya que este solo necesita conocer un endpoint, mientras el Gateway orquesta la comunicación con los microservicios internos.\n\nTambién exploraremos el ruteo dinámico y el balanceo de carga, asegurando que el tráfico se distribuya de forma equitativa entre las instancias saludables. El dominio de estos patrones de infraestructura es lo que permite que una arquitectura de microservicios sea realmente escalable y segura en un entorno de producción real, protegiendo los servicios internos de la exposición directa a Internet.",
        "contentEn": "As the number of services grows, managing them manually becomes impossible. Service Discovery allows services to locate each other dynamically in environments where IP addresses constantly change due to scaling or cloud deployment. We will look at tools like Consul or the integrated discovery in Kubernetes to maintain an updated registry of available instances.\n\nThe API Gateway pattern acts as the single point of entry for external clients. We will analyze how it centralizes critical functions such as request routing, SSL termination, authentication, and rate limiting. This greatly simplifies client-side development, as the client only needs to know one endpoint, while the Gateway orchestrates communication with internal microservices.\n\nWe will also explore dynamic routing and load balancing, ensuring that traffic is distributed equitably among healthy instances. Mastering these infrastructure patterns is what allows a microservices architecture to be truly scalable and secure in a real production environment, protecting internal services from direct exposure to the Internet.",
        "type": "text"
      },
      {
        "title": "Persistencia de Datos Distribuida",
        "content": "Uno de los mayores retos en microservicios es la gestión de datos. El principio de 'Database per Service' asegura el desacoplamiento, pero elimina la posibilidad de realizar transacciones ACID tradicionales entre diferentes servicios. Estudiaremos cómo manejar la consistencia eventual y por qué es una decisión arquitectónica necesaria en sistemas altamente distribuidos.\n\nImplementaremos el patrón 'Saga' para gestionar transacciones distribuidas. Veremos los dos enfoques principales: coreografía (donde los servicios se comunican mediante eventos) y orquestación (donde un componente central dirige la secuencia). Aprenderemos a diseñar transacciones compensatorias para revertir cambios en caso de fallo en alguno de los pasos de la saga, garantizando la integridad del sistema global.\n\nTambién exploraremos técnicas como la replicación de datos para lecturas rápidas y el uso de diferentes tipos de bases de datos (políglota) según las necesidades de cada servicio. El estudiante terminará este módulo con una comprensión profunda de cómo estructurar la persistencia en un mundo distribuido, evitando los cuellos de botella y los problemas de integridad comunes.",
        "contentEn": "One of the greatest challenges in microservices is data management. The 'Database per Service' principle ensures decoupling but eliminates the possibility of performing traditional ACID transactions across different services. We will study how to handle eventual consistency and why it is a necessary architectural decision in highly distributed systems.\n\nWe will implement the 'Saga' pattern to manage distributed transactions. We will see the two main approaches: choreography (where services communicate via events) and orchestration (where a central component directs the sequence). We will learn to design compensatory transactions to roll back changes in case of failure in any of the saga steps, guaranteeing global system integrity.\n\nWe will also explore techniques like data replication for fast reads and the use of different types of databases (polyglot) based on each service's needs. The student will finish this module with a deep understanding of how to structure persistence in a distributed world, avoiding common bottlenecks and integrity issues.",
        "type": "text"
      },
      {
        "title": "Seguridad en Microservicios",
        "content": "La seguridad en microservicios requiere un enfoque de 'Confianza Cero' (Zero Trust). No podemos asumir que una petición es segura solo porque proviene de la red interna. Implementaremos autenticación y autorización centralizada utilizando JSON Web Tokens (JWT) y protocolos como OAuth2. Veremos cómo el API Gateway puede validar tokens y propagar la identidad del usuario de forma segura a través de todos los servicios.\n\nAbordaremos la seguridad en la capa de transporte mediante mTLS (Mutual TLS), asegurando que la comunicación entre los propios microservicios esté cifrada y que solo servicios autorizados puedan hablar entre sí. También estudiaremos la gestión de secretos (API keys, contraseñas de BD) utilizando herramientas como HashiCorp Vault para evitar hardcodear credenciales en el código o configuraciones.\n\nFinalmente, analizaremos la protección contra ataques de denegación de servicio (DoS) y el escaneo de vulnerabilidades en las imágenes de contenedores. Este módulo es crítico para asegurar que la flexibilidad de los microservicios no se traduzca en una vulnerabilidad para la organización, manteniendo los datos de los usuarios protegidos en cada punto de contacto del sistema.",
        "contentEn": "Security in microservices requires a 'Zero Trust' approach. We cannot assume a request is safe just because it comes from the internal network. We will implement centralized authentication and authorization using JSON Web Tokens (JWT) and protocols like OAuth2. We will see how the API Gateway can validate tokens and propagate user identity securely across all services.\n\nWe will address transport layer security through mTLS (Mutual TLS), ensuring communication between microservices themselves is encrypted and that only authorized services can talk to each other. We will also study secret management (API keys, DB passwords) using tools like HashiCorp Vault to avoid hardcoding credentials in code or configurations.\n\nFinally, we will analyze protection against Denial of Service (DoS) attacks and vulnerability scanning in container images. This module is critical for ensuring that microservices' flexibility does not translate into a vulnerability for the organization, keeping user data protected at every touchpoint of the system.",
        "type": "text"
      },
      {
        "title": "Observabilidad y Monitoreo",
        "content": "En un sistema distribuido, saber qué está pasando internamente es vital para el diagnóstico de errores. La observabilidad se basa en tres pilares: Logs, Métricas y Tracing. Aprenderemos a implementar logs estructurados y centralizados (usando el stack ELK o similares) para poder realizar búsquedas a través de miles de registros de diferentes servicios en un solo lugar.\n\nEl 'Distributed Tracing' (seguimiento distribuido) nos permite ver el recorrido completo de una petición desde que entra al sistema hasta que pasa por múltiples microservicios. Utilizaremos estándares como OpenTelemetry para identificar qué servicio está causando latencia o dónde se está produciendo un error exacto en una cadena compleja de llamadas. Esto reduce drásticamente el tiempo de resolución de problemas.\n\nTambién configuraremos dashboards de métricas en tiempo real (Prometheus/Grafana) para monitorizar la salud del sistema, el uso de recursos y el rendimiento de las APIs. Al finalizar este módulo, serás capaz de construir sistemas 'transparentes' donde cualquier anomalía sea detectada y diagnosticada de forma automática antes de que afecte gravemente a los usuarios.",
        "contentEn": "In a distributed system, knowing what is happening internally is vital for error diagnosis. Observability is based on three pillars: Logs, Metrics, and Tracing. We will learn to implement structured and centralized logs (using the ELK stack or similar) to be able to search through thousands of records from different services in one place.\n\nDistributed Tracing allows us to see the full path of a request from the moment it enters the system until it passes through multiple microservices. We will use standards like OpenTelemetry to identify which service is causing latency or exactly where an error is occurring in a complex chain of calls. This drastically reduces troubleshooting time.\n\nWe will also set up real-time metric dashboards (Prometheus/Grafana) to monitor system health, resource usage, and API performance. By the end of this module, you will be able to build 'transparent' systems where any anomaly is automatically detected and diagnosed before it seriously affects users.",
        "type": "text"
      },
      {
        "title": "Despliegue con Docker y Kubernetes",
        "content": "El ciclo de vida de los microservicios culmina en su despliegue y orquestación. Docker es el estándar para empaquetar servicios en unidades ligeras y portables, asegurando que funcionen igual en desarrollo que en producción. Aprenderemos a escribir Dockerfiles eficientes y a gestionar imágenes en registros privados para un flujo de trabajo profesional.\n\nKubernetes es la plataforma líder para la orquestación de contenedores. Profundizaremos en conceptos como Pods, Deployments y Services para gestionar el despliegue automático, el escalado horizontal y la resiliencia (self-healing) de nuestros microservicios. Veremos cómo Kubernetes maneja la actualización de servicios sin tiempo de inactividad (Rolling Updates) y cómo gestionar la configuración mediante ConfigMaps y Secrets.\n\nFinalmente, integraremos todo en una tubería de CI/CD (Integración y Despliegue Continuo), automatizando desde la ejecución de tests hasta el despliegue en el clúster. El estudiante terminará el curso habiendo construido, desplegado y monitorizado un sistema de microservicios completo, listo para enfrentar los desafíos de escala y complejidad de las aplicaciones empresariales modernas.",
        "contentEn": "The lifecycle of microservices culminates in their deployment and orchestration. Docker is the standard for packaging services into lightweight, portable units, ensuring they work the same in development as in production. We will learn to write efficient Dockerfiles and manage images in private registries for a professional workflow.\n\nKubernetes is the leading platform for container orchestration. We will delve into concepts like Pods, Deployments, and Services to manage automatic deployment, horizontal scaling, and self-healing of our microservices. We will see how Kubernetes handles zero-downtime service updates (Rolling Updates) and how to manage configuration using ConfigMaps and Secrets.\n\nFinally, we will integrate everything into a CI/CD pipeline (Continuous Integration and Deployment), automating everything from running tests to deploying to the cluster. The student will finish the course having built, deployed, and monitored a complete microservices system, ready to face the scale and complexity challenges of modern enterprise applications.",
        "type": "text"
      }
    ]
  },
  {
    "translationKey": "FLUTTER",
    "category": "Mobile",
    "title": "Desarrollo con Flutter",
    "titleEn": "Development with Flutter",
    "description": "Crea aplicaciones móviles nativas para iOS y Android con un solo código.",
    "descriptionEn": "Create native mobile apps for iOS and Android with a single codebase.",
    "coverImage": "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?q=80&w=2070&auto=format&fit=crop",
    "modules": [
      {
        "title": "Introducción a Dart",
        "content": "Dart es el lenguaje detrás de Flutter, diseñado por Google para ofrecer un rendimiento excepcional y una experiencia de desarrollo fluida. En este módulo, exploraremos su sistema de tipado fuerte pero flexible, y características únicas como el 'Sound Null Safety', que elimina una de las causas más comunes de errores en aplicaciones móviles. Aprenderemos la sintaxis básica, desde variables y tipos de datos hasta el uso de Mixins y extensiones.\n\nLa programación asíncrona es vital en el desarrollo móvil para mantener la interfaz de usuario reactiva mientras se realizan tareas pesadas. Estudiaremos en profundidad el uso de `Futures` y `Streams`, y cómo la sintaxis `async/await` facilita la gestión de procesos concurrentes. Entender el 'Event Loop' de Dart es crucial para evitar bloqueos en el hilo principal de la aplicación, asegurando una experiencia de usuario suave y sin interrupciones.\n\nFinalmente, repasaremos los conceptos de programación orientada a objetos en Dart, centrándonos en constructores nombrados, fábricas y clases abstractas. Veremos cómo Dart compila a código nativo ARM y x86, así como a JavaScript, lo que permite que una única base de código se ejecute con un rendimiento cercano al nativo en múltiples plataformas. Al concluir este módulo, tendrás la base técnica necesaria para empezar a construir interfaces con Flutter.",
        "contentEn": "Dart is the language behind Flutter, designed by Google to offer exceptional performance and a fluid development experience. In this module, we will explore its strong but flexible type system and unique features like Sound Null Safety, which eliminates one of the most common causes of errors in mobile applications. We will learn basic syntax, from variables and data types to the use of Mixins and extensions.\n\nAsynchronous programming is vital in mobile development to keep the user interface reactive while performing heavy tasks. We will study in depth the use of `Futures` and `Streams`, and how `async/await` syntax facilitates concurrent process management. Understanding Dart's Event Loop is crucial for avoiding blocks on the application's main thread, ensuring a smooth and uninterrupted user experience.\n\nFinally, we will review object-oriented programming concepts in Dart, focusing on named constructors, factories, and abstract classes. We will see how Dart compiles to ARM and x86 native code, as well as JavaScript, allowing a single codebase to run with near-native performance on multiple platforms. By the end of this module, you will have the technical foundation necessary to start building interfaces with Flutter.",
        "type": "text"
      },
      {
        "title": "Widgets y Composición de UI",
        "content": "En Flutter, todo es un Widget. Desde un simple botón hasta la estructura completa de una pantalla, los widgets son los bloques de construcción de tu aplicación. Aprenderemos la diferencia fundamental entre `StatelessWidget` y `StatefulWidget`, y cuándo utilizar cada uno para optimizar el rendimiento y la gestión de recursos. Veremos cómo Flutter utiliza un modelo de composición en lugar de herencia rígida para crear interfaces complejas.\n\nEstudiaremos los widgets estructurales como `Scaffold`, `AppBar` y `Container`, y cómo organizar el diseño utilizando `Row`, `Column` y `Stack`. Profundizaremos en el sistema de restricciones (constraints) de Flutter: 'Constraints go down, sizes go up, parent sets position'. Entender este flujo es la clave para resolver problemas comunes de desbordamiento y diseño responsivo en diferentes tamaños de pantalla.\n\nTambién exploraremos widgets de estilo y decoración, aprendiendo a aplicar temas globales para mantener la consistencia visual en toda la app. Veremos cómo utilizar `ListView` y `GridView` para mostrar colecciones de datos de forma eficiente mediante constructores perezosos (lazy loading). Al finalizar el módulo, serás capaz de traducir diseños de UI complejos en código Flutter limpio y mantenible.",
        "contentEn": "In Flutter, everything is a Widget. From a simple button to the entire structure of a screen, widgets are the building blocks of your application. We will learn the fundamental difference between `StatelessWidget` and `StatefulWidget`, and when to use each to optimize performance and resource management. We will see how Flutter uses a composition model instead of rigid inheritance to create complex interfaces.\n\nWe will study structural widgets like `Scaffold`, `AppBar`, and `Container`, and how to organize layout using `Row`, `Column`, and `Stack`. We will delve into Flutter's constraints system: 'Constraints go down, sizes go up, parent sets position'. Understanding this flow is key to solving common overflow and responsive design issues across different screen sizes.\n\nWe will also explore styling and decoration widgets, learning to apply global themes to maintain visual consistency throughout the app. We will see how to use `ListView` and `GridView` to display data collections efficiently using lazy loading constructors. By the end of the module, you will be able to translate complex UI designs into clean, maintainable Flutter code.",
        "type": "text"
      },
      {
        "title": "Gestión de Estado (Provider/Riverpod)",
        "content": "La gestión de estado es uno de los temas más debatidos y cruciales en Flutter. A medida que la aplicación crece, pasar datos entre widgets se vuelve inmanejable. Estudiaremos `Provider`, una de las soluciones más recomendadas por Google debido a su simplicidad y potencia. Aprenderemos a utilizar `ChangeNotifier` y `Consumer` para notificar cambios y reconstruir solo las partes necesarias de la UI, optimizando el rendimiento.\n\nTambién exploraremos `Riverpod`, una evolución de Provider que soluciona muchas de sus limitaciones y ofrece un sistema de inyección de dependencias más robusto y seguro en tiempo de compilación. Veremos cómo manejar estados complejos, estados de carga y errores de forma declarativa. Compararemos estos enfoques con patrones como BLoC (Business Logic Component), entendiendo cuándo la complejidad adicional está justificada por la escala del proyecto.\n\nFinalmente, analizaremos el concepto de estado efímero vs. estado de aplicación. Aprenderemos a decidir qué información debe vivir localmente en un widget y qué debe ser gestionada de forma global. El dominio de estas herramientas permitirá al estudiante construir aplicaciones escalables donde la lógica de negocio esté claramente separada de la capa de presentación.",
        "contentEn": "State management is one of the most debated and crucial topics in Flutter. As the application grows, passing data between widgets becomes unmanageable. We will study `Provider`, one of the most recommended solutions by Google due to its simplicity and power. We will learn to use `ChangeNotifier` and `Consumer` to notify changes and rebuild only the necessary parts of the UI, optimizing performance.\n\nWe will also explore `Riverpod`, an evolution of Provider that solves many of its limitations and offers a more robust and compile-time safe dependency injection system. We will see how to handle complex states, loading states, and errors declaratively. We will compare these approaches with patterns like BLoC (Business Logic Component), understanding when the additional complexity is justified by project scale.\n\nFinally, we will analyze the concept of ephemeral state vs. application state. We will learn to decide what information should live locally in a widget and what should be managed globally. Mastering these tools will allow the student to build scalable applications where business logic is clearly separated from the presentation layer.",
        "type": "text"
      },
      {
        "title": "Navegación y Rutas",
        "content": "Navegar entre pantallas es una parte fundamental de la experiencia del usuario. Comenzaremos con el sistema de rutas imperativo clásico, utilizando `Navigator.push` y `Navigator.pop` para gestionar la pila de pantallas. Veremos cómo definir rutas nombradas y cómo pasar argumentos de forma segura entre diferentes vistas de la aplicación, permitiendo un flujo de información coherente.\n\nProfundizaremos en el Navigator 2.0 (Router API), un enfoque declarativo mucho más potente para aplicaciones complejas que requieren un control total sobre la pila de navegación, ruteo web y enlaces profundos (Deep Linking). Aprenderemos a utilizar paquetes como `go_router` que simplifican enormemente la implementación de este sistema, facilitando la gestión de rutas anidadas y guardias de navegación.\n\nTambién abordaremos la creación de transiciones personalizadas entre pantallas para mejorar el 'feeling' de la aplicación. Veremos cómo integrar la navegación con el botón físico de 'atrás' en Android y gestos en iOS. Al finalizar este módulo, el estudiante será capaz de diseñar flujos de usuario complejos y robustos, asegurando que la navegación sea intuitiva y esté perfectamente integrada con el estado de la aplicación.",
        "contentEn": "Navigating between screens is a fundamental part of the user experience. We will start with the classic imperative routing system, using `Navigator.push` and `Navigator.pop` to manage the screen stack. We will see how to define named routes and how to pass arguments safely between different views of the application, allowing for a coherent information flow.\n\nWe will delve into Navigator 2.0 (Router API), a much more powerful declarative approach for complex applications requiring total control over the navigation stack, web routing, and Deep Linking. We will learn to use packages like `go_router` that greatly simplify this system's implementation, facilitating nested route management and navigation guards.\n\nWe will also address creating custom transitions between screens to improve the application's 'feeling'. We will see how to integrate navigation with the physical 'back' button on Android and gestures on iOS. By the end of this module, the student will be able to design complex and robust user flows, ensuring navigation is intuitive and perfectly integrated with application state.",
        "type": "text"
      },
      {
        "title": "Integración con APIs REST",
        "content": "La mayoría de las aplicaciones modernas dependen de datos externos. En este módulo, aprenderemos a consumir servicios web utilizando el protocolo HTTP. Veremos cómo realizar peticiones GET, POST, PUT y DELETE de forma eficiente, y cómo manejar los diferentes códigos de estado de respuesta. Estudiaremos el uso del paquete `dio` por sus capacidades avanzadas como interceptores y gestión global de errores.\n\nEl parseo de datos JSON es una habilidad crítica. Aprenderemos a transformar respuestas de texto plano en objetos Dart fuertemente tipados utilizando modelos y técnicas de serialización (manual y mediante generación de código con `json_serializable`). Esto previene errores en tiempo de ejecución y mejora la legibilidad y mantenibilidad del código al trabajar con APIs complejas.\n\nTambién cubriremos la gestión de errores de red, tiempos de espera y la implementación de estados de carga (shimmers) para ofrecer una buena experiencia al usuario mientras espera los datos. Veremos cómo cachear respuestas básicas para reducir el consumo de datos. Al concluir el módulo, tu aplicación será capaz de interactuar con cualquier backend moderno de forma fluida y segura.",
        "contentEn": "Most modern applications depend on external data. In this module, we will learn to consume web services using the HTTP protocol. We will see how to efficiently perform GET, POST, PUT, and DELETE requests, and how to handle different response status codes. We will study the use of the `dio` package for its advanced capabilities like interceptors and global error management.\n\nJSON data parsing is a critical skill. We will learn to transform plain text responses into strongly typed Dart objects using models and serialization techniques (manual and via code generation with `json_serializable`). This prevents runtime errors and improves code readability and maintainability when working with complex APIs.\n\nWe will also cover network error management, timeouts, and the implementation of loading states (shimmers) to offer a good user experience while waiting for data. We will see how to cache basic responses to reduce data consumption. Upon conclusion of the module, your application will be able to interact with any modern backend smoothly and safely.",
        "type": "text"
      },
      {
        "title": "Almacenamiento Local y Firebase",
        "content": "La persistencia de datos local permite que las aplicaciones funcionen sin conexión y guarden la configuración del usuario. Exploraremos `shared_preferences` para almacenar datos simples como tokens de sesión o preferencias de tema, y `sqflite` para bases de datos relacionales locales más complejas que requieran consultas SQL. Aprenderemos a migrar esquemas de base de datos y a realizar operaciones CRUD locales.\n\nProfundizaremos en la integración con Firebase, la plataforma de backend como servicio de Google preferida para Flutter. Configuraremos Firebase Auth para gestionar el registro e inicio de sesión de usuarios de forma segura. Veremos cómo utilizar Cloud Firestore para la persistencia en la nube en tiempo real, permitiendo que los cambios en los datos se reflejen instantáneamente en todos los dispositivos conectados.\n\nFinalmente, introduciremos las notificaciones push con Firebase Cloud Messaging (FCM). Aprenderemos a configurar los certificados necesarios para iOS y Android y a manejar mensajes tanto en primer plano como en segundo plano. Este módulo proporciona las herramientas necesarias para construir aplicaciones 'full-stack' conectadas y capaces de retener información de forma persistente y profesional.",
        "contentEn": "Local data persistence allows applications to work offline and save user settings. We will explore `shared_preferences` for storing simple data like session tokens or theme preferences, and `sqflite` for more complex local relational databases requiring SQL queries. We will learn to migrate database schemas and perform local CRUD operations.\n\nWe will delve into integration with Firebase, Google's preferred backend-as-a-service platform for Flutter. We will configure Firebase Auth to manage secure user registration and login. We will see how to use Cloud Firestore for real-time cloud persistence, allowing data changes to be reflected instantly across all connected devices.\n\nFinally, we will introduce push notifications with Firebase Cloud Messaging (FCM). We will learn to configure necessary certificates for iOS and Android and handle messages in both foreground and background. This module provides necessary tools to build connected 'full-stack' applications capable of retaining information persistently and professionally.",
        "type": "text"
      },
      {
        "title": "Animaciones y Personalización",
        "content": "Las animaciones son lo que hace que una aplicación se sienta fluida y pulida. En Flutter, las animaciones se dividen en implícitas y explícitas. Comenzaremos con widgets de animación implícita como `AnimatedContainer` y `AnimatedOpacity`, que permiten crear efectos visuales con un esfuerzo mínimo simplemente cambiando una propiedad y disparando una reconstrucción.\n\nPara un control total, estudiaremos las animaciones explícitas utilizando `AnimationController`, `Tween` y `CurvedAnimation`. Aprenderemos a sincronizar múltiples animaciones, crear efectos de encadenamiento (staggered animations) y utilizar el widget `AnimatedBuilder` para optimizar el rendimiento. Veremos cómo animar transiciones de elementos compartidos entre pantallas mediante el widget `Hero`.\n\nTambién exploraremos el diseño de componentes personalizados utilizando `CustomPainter`, lo que permite dibujar formas geométricas y gráficos complejos directamente en el lienzo (canvas) de Flutter. Veremos cómo utilizar Lottie para integrar animaciones vectoriales de alta calidad creadas por diseñadores. Al finalizar este módulo, serás capaz de elevar la calidad estética de tus aplicaciones a un nivel profesional mediante el movimiento y el diseño detallado.",
        "contentEn": "Animations are what make an application feel fluid and polished. In Flutter, animations are divided into implicit and explicit. We will start with implicit animation widgets like `AnimatedContainer` and `AnimatedOpacity`, which allow creating visual effects with minimal effort by simply changing a property and triggering a rebuild.\n\nFor total control, we will study explicit animations using `AnimationController`, `Tween`, and `CurvedAnimation`. We will learn to synchronize multiple animations, create staggered effects, and use the `AnimatedBuilder` widget to optimize performance. We will see how to animate transitions of shared elements between screens using the `Hero` widget.\n\nWe will also explore custom component design using `CustomPainter`, allowing for drawing complex geometric shapes and graphics directly on Flutter's canvas. We will see how to use Lottie to integrate high-quality vector animations created by designers. By the end of this module, you will be able to elevate your applications' aesthetic quality to a professional level through motion and detailed design.",
        "type": "text"
      },
      {
        "title": "Publicación en Tiendas",
        "content": "El paso final es llevar tu aplicación al mundo real. Aprenderemos el proceso de preparación para producción, que incluye la optimización del tamaño del binario, la ofuscación de código para seguridad y la configuración de los iconos y pantallas de carga (splash screens) para ambas plataformas. Veremos cómo gestionar diferentes entornos (desarrollo, staging, producción) mediante variables de entorno y sabores (flavors).\n\nEstudiaremos los requisitos específicos de la Apple App Store y la Google Play Store, desde la creación de certificados de firma hasta la redacción de políticas de privacidad. Aprenderemos a generar App Bundles para Android y archivos .ipa para iOS. Veremos cómo utilizar herramientas de automatización como Fastlane para simplificar el proceso de despliegue y subida de builds de prueba a TestFlight o Google Play Console.\n\nFinalmente, daremos un vistazo al despliegue de Flutter para Web y Escritorio, aprovechando la naturaleza multiplataforma del framework. Al concluir el curso, habrás construido una aplicación completa, animada, conectada a un backend y persistente, y poseerás el conocimiento necesario para publicarla y mantenerla con éxito en las tiendas oficiales.",
        "contentEn": "The final step is bringing your application to the real world. We will learn the production preparation process, which includes binary size optimization, code obfuscation for security, and configuring icons and splash screens for both platforms. We will see how to manage different environments (development, staging, production) using environment variables and flavors.\n\nWe will study specific Apple App Store and Google Play Store requirements, from creating signing certificates to drafting privacy policies. We will learn to generate App Bundles for Android and .ipa files for iOS. We will see how to use automation tools like Fastlane to simplify the deployment process and build uploads to TestFlight or Google Play Console.\n\nFinally, we will take a look at Flutter deployment for Web and Desktop, leveraging the framework's multiplatform nature. Upon concluding the course, you will have built a complete, animated, backend-connected, and persistent application, and you will possess the knowledge necessary to successfully publish and maintain it in official stores.",
        "type": "text"
      }
    ]
  },
  {
    "translationKey": "SQL_OPT",
    "category": "Database",
    "title": "Optimización de SQL",
    "titleEn": "SQL Optimization",
    "description": "Lleva tus consultas al siguiente nivel con técnicas avanzadas de indexación.",
    "descriptionEn": "Take your queries to the next level with advanced indexing techniques.",
    "coverImage": "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?q=80&w=2042&auto=format&fit=crop",
    "modules": [
      {
        "title": "Arquitectura del Motor SQL",
        "content": "Para optimizar consultas SQL, primero debemos entender qué sucede cuando pulsamos 'ejecutar'. Estudiaremos los componentes principales de un motor de base de datos: el analizador (parser), el reescritor de consultas y, el más importante, el optimizador. Analizaremos cómo el motor transforma el SQL declarativo en un plan de ejecución procedimental basado en estadísticas de datos.\n\nCompararemos los modelos de optimización basados en reglas frente a los basados en costes (CBO). Entenderemos cómo el motor decide entre realizar un escaneo secuencial de tabla (Seq Scan) o utilizar un índice, basándose en la selectividad de los datos y el coste estimado de I/O. Este conocimiento es la base para diagnosticar por qué una consulta que antes era rápida ahora es lenta.\n\nTambién abordaremos la arquitectura de almacenamiento en disco: páginas, bloques y el buffer cache. Aprenderemos cómo el motor gestiona la memoria para minimizar el acceso a disco, que es el cuello de botella más común en bases de datos. Al finalizar el módulo, el estudiante tendrá una visión técnica de la 'caja negra' que es el motor SQL, permitiéndole tomar decisiones informadas sobre el diseño de sus consultas.",
        "contentEn": "To optimize SQL queries, we must first understand what happens when we hit 'execute'. We will study the core components of a database engine: the parser, the query rewriter, and, most importantly, the optimizer. We will analyze how the engine transforms declarative SQL into a procedural execution plan based on data statistics.\n\nWe will compare rule-based vs. cost-based optimization (CBO) models. We will understand how the engine decides between performing a sequential table scan (Seq Scan) or using an index, based on data selectivity and estimated I/O cost. This knowledge is the basis for diagnosing why a once-fast query is now slow.\n\nWe will also address disk storage architecture: pages, blocks, and the buffer cache. We will learn how the engine manages memory to minimize disk access, which is the most common bottleneck in databases. By the end of the module, the student will have a technical view of the 'black box' that is the SQL engine, allowing them to make informed decisions about their query design.",
        "type": "text"
      },
      {
        "title": "Plan de Ejecución y Análisis",
        "content": "El comando `EXPLAIN` es la herramienta de diagnóstico más potente para un desarrollador de bases de datos. Aprenderemos a leer e interpretar planes de ejecución complejos, identificando los nodos de operación: Scans, Joins, Aggregates y Sorts. Veremos cómo distinguir entre un `Index Scan` y un `Index Only Scan`, y por qué este último es el objetivo ideal para consultas de alto rendimiento.\n\nAnalizaremos métricas clave como el coste relativo, el número de filas estimadas frente a las reales y el tiempo de ejecución de cada paso. Aprenderemos a identificar 'operaciones costosas' como los escaneos de tablas gigantes o los ordenamientos en disco (External Merge Sort) que ocurren cuando la memoria de trabajo es insuficiente. Veremos cómo las estadísticas desactualizadas pueden engañar al optimizador y llevarlo a elegir planes ineficientes.\n\nTambién utilizaremos herramientas de visualización de planes para facilitar la comprensión de consultas con múltiples niveles de anidamiento. Al finalizar este módulo, serás capaz de 'ver' lo que el motor está haciendo y localizar exactamente el punto donde se está perdiendo el rendimiento, fundamentando tus optimizaciones en datos reales y no en suposiciones.",
        "contentEn": "The `EXPLAIN` command is the most powerful diagnostic tool for a database developer. We will learn to read and interpret complex execution plans, identifying operation nodes: Scans, Joins, Aggregates, and Sorts. We will see how to distinguish between an `Index Scan` and an `Index Only Scan`, and why the latter is the ideal target for high-performance queries.\n\nWe will analyze key metrics such as relative cost, estimated vs. actual rows, and execution time for each step. We will learn to identify 'expensive operations' like giant table scans or disk-based sorts (External Merge Sort) that occur when working memory is insufficient. We will see how outdated statistics can mislead the optimizer into choosing inefficient plans.\n\nWe will also use plan visualization tools to facilitate understanding of queries with multiple levels of nesting. By the end of this module, you will be able to 'see' what the engine is doing and locate exactly where performance is being lost, basing your optimizations on real data rather than assumptions.",
        "type": "text"
      },
      {
        "title": "Estrategias de Indexación",
        "content": "Los índices son la herramienta número uno para la optimización, pero su mal uso puede degradar el rendimiento de las escrituras. Estudiaremos en profundidad los índices B-Tree, entendiendo su estructura de árbol balanceado y por qué son ideales para búsquedas de igualdad y rangos. Analizaremos la importancia del orden de las columnas en los índices compuestos (regla de la izquierda) y cómo el optimizador los aprovecha.\n\nExploraremos tipos de índices avanzados para casos de uso específicos: índices Hash para igualdad perfecta, índices GIN y GiST para datos complejos como JSONB, búsqueda de texto completo y datos geoespaciales. Aprenderemos sobre los índices parciales, que permiten indexar solo un subconjunto de filas (por ejemplo, donde `activo = true`), ahorrando espacio y mejorando la velocidad en tablas masivas.\n\nTambién abordaremos el concepto de índices cubrientes (covering indexes), que incluyen columnas adicionales para permitir que el motor responda a la consulta directamente desde el índice sin acceder a la tabla principal (Heap). Al finalizar el módulo, sabrás diseñar la estrategia de indexación perfecta para cada tipo de consulta, equilibrando la velocidad de lectura con el impacto en las operaciones de INSERT y UPDATE.",
        "contentEn": "Indexes are the number one tool for optimization, but their misuse can degrade write performance. We will study B-Tree indexes in depth, understanding their balanced tree structure and why they are ideal for equality and range searches. We will analyze the importance of column order in composite indexes (left-side rule) and how the optimizer leverages them.\n\nWe will explore advanced index types for specific use cases: Hash indexes for perfect equality, GIN and GiST indexes for complex data like JSONB, full-text search, and geospatial data. We will learn about partial indexes, which allow indexing only a subset of rows (e.g., where `active = true`), saving space and improving speed in massive tables.\n\nWe will also address the concept of covering indexes, which include additional columns to allow the engine to answer the query directly from the index without accessing the main table (Heap). By the end of the module, you will know how to design the perfect indexing strategy for each type of query, balancing read speed with the impact on INSERT and UPDATE operations.",
        "type": "text"
      },
      {
        "title": "Optimización de Joins",
        "content": "Las uniones (joins) entre tablas son a menudo las operaciones más pesadas en bases de datos relacionales. Estudiaremos los tres algoritmos principales de join: `Nested Loop Join` (ideal para conjuntos pequeños), `Hash Join` (muy eficiente para tablas grandes sin índices) y `Merge Join` (óptimo cuando los datos ya están ordenados). Aprenderemos bajo qué condiciones el optimizador elige cada uno.\n\nVeremos técnicas para optimizar uniones, como asegurar que las columnas de enlace tengan tipos de datos compatibles para evitar conversiones implícitas que deshabilitan el uso de índices. Aprenderemos a reescribir subconsultas como joins y viceversa, entendiendo cuándo el optimizador es capaz de 'aplanar' la lógica para mejorar el rendimiento. También abordaremos el orden de los joins en consultas multitable.\n\nExploraremos el uso de 'Lateral Joins' y cómo pueden ser más eficientes para ciertos tipos de agregaciones por fila. Al concluir este módulo, tendrás el criterio técnico para estructurar tus uniones de forma que el motor pueda procesarlas con el menor coste computacional posible, evitando los temidos productos cartesianos accidentales.",
        "contentEn": "Joins between tables are often the heaviest operations in relational databases. We will study the three main join algorithms: `Nested Loop Join` (ideal for small sets), `Hash Join` (very efficient for large tables without indexes), and `Merge Join` (optimal when data is already sorted). We will learn under what conditions the optimizer chooses each one.\n\nWe will see techniques for optimizing joins, such as ensuring linking columns have compatible data types to avoid implicit conversions that disable index usage. We will learn to rewrite subqueries as joins and vice-versa, understanding when the optimizer is able to 'flatten' the logic to improve performance. We will also address join order in multi-table queries.\n\nWe will explore the use of 'Lateral Joins' and how they can be more efficient for certain types of per-row aggregations. Upon concluding this module, you will have the technical criteria to structure your joins so the engine can process them with the lowest possible computational cost, avoiding dreaded accidental cartesian products.",
        "type": "text"
      },
      {
        "title": "Vistas Materializadas y Almacenadas",
        "content": "Cuando las consultas son demasiado complejas o el volumen de datos es extremo, las vistas materializadas son una solución excelente. A diferencia de las vistas normales, las materializadas almacenan físicamente el resultado de la consulta en disco. Aprenderemos a crearlas, gestionarlas y decidir estrategias de refresco (manual, programado o concurrente) según la tolerancia a la latencia de los datos.\n\nTambién profundizaremos en el uso de procedimientos almacenados y funciones. Analizaremos las ventajas de rendimiento que ofrecen al reducir el tráfico de red y permitir que el motor pre-compile el plan de ejecución. Estudiaremos la diferencia entre funciones volátiles, estables e inmutables, y cómo estas definiciones afectan a la capacidad del optimizador para realizar optimizaciones constantes.\n\nAbordaremos los riesgos de la lógica de negocio excesiva en la base de datos y cómo mantener un equilibrio saludable entre la agilidad del código y el rendimiento del motor. Al finalizar el módulo, sabrás cuándo 'congelar' resultados mediante materialización y cuándo encapsular procesos pesados en el servidor de base de datos para maximizar la eficiencia global del sistema.",
        "contentEn": "When queries are too complex or data volume is extreme, materialized views are an excellent solution. Unlike normal views, materialized views physically store the query result on disk. We will learn to create, manage, and decide on refresh strategies (manual, scheduled, or concurrent) based on data latency tolerance.\n\nWe will also delve into the use of stored procedures and functions. We will analyze the performance advantages they offer by reducing network traffic and allowing the engine to pre-compile the execution plan. We will study the difference between volatile, stable, and immutable functions, and how these definitions affect the optimizer's ability to perform constant folding.\n\nWe will address the risks of excessive business logic in the database and how to maintain a healthy balance between code agility and engine performance. By the end of the module, you will know when to 'freeze' results through materialization and when to encapsulate heavy processes in the database server to maximize overall system efficiency.",
        "type": "text"
      },
      {
        "title": "Particionamiento de Tablas",
        "content": "El particionamiento de tablas es una técnica de 'divide y vencerás' esencial para bases de datos de varios terabytes. Consiste en dividir una tabla lógica en tablas físicas más pequeñas basadas en una clave de partición (como una fecha o una región). Aprenderemos sobre el particionamiento por rango, por lista y por hash, y cómo esto mejora la manejabilidad y el rendimiento de las consultas.\n\nVeremos el concepto de 'Partition Pruning', donde el optimizador ignora automáticamente las particiones que no contienen datos relevantes para la consulta, reduciendo drásticamente el I/O. Estudiaremos cómo gestionar el ciclo de vida de los datos, permitiendo, por ejemplo, archivar o eliminar particiones de años antiguos de forma casi instantánea sin afectar a la disponibilidad de los datos actuales.\n\nTambién analizaremos los retos del particionamiento, como la gestión de claves primarias y la creación de índices globales vs. locales. El dominio del particionamiento te permitirá escalar tus sistemas de datos mucho más allá de los límites de una tabla tradicional, asegurando que el rendimiento se mantenga constante a medida que el volumen de información crece exponencialmente.",
        "contentEn": "Table partitioning is an essential 'divide and conquer' technique for multi-terabyte databases. It consists of dividing a logical table into smaller physical tables based on a partition key (such as a date or a region). We will learn about range, list, and hash partitioning, and how this improves manageability and query performance.\n\nWe will see the concept of 'Partition Pruning', where the optimizer automatically ignores partitions that do not contain relevant data for the query, drastically reducing I/O. We will study how to manage data lifecycles, allowing, for example, archiving or deleting partitions from old years almost instantly without affecting current data availability.\n\nWe will also analyze partitioning challenges, such as managing primary keys and creating global vs. local indexes. Mastering partitioning will allow you to scale your data systems far beyond the limits of a traditional table, ensuring performance remains constant as information volume grows exponentially.",
        "type": "text"
      },
      {
        "title": "Prevención de Deadlocks",
        "content": "En entornos multiusuario, los deadlocks y la contención de bloqueos son problemas comunes que degradan el rendimiento. Estudiaremos los niveles de aislamiento de transacciones de SQL (Read Uncommitted, Read Committed, Repeatable Read y Serializable) y cómo cada uno afecta a la concurrencia y a la integridad de los datos (fenómenos de lectura sucia, no repetible y fantasma).\n\nAnalizaremos cómo funcionan los bloqueos internos: bloqueos de fila, de página y de tabla. Aprenderemos a identificar consultas que retienen bloqueos durante demasiado tiempo y cómo optimizarlas mediante transacciones más cortas y ordenadas. Veremos el uso de técnicas de 'Optimistic Locking' frente a 'Pessimistic Locking' y cuándo aplicar cada una en el diseño de la aplicación.\n\nTambién estudiaremos el MVCC (Multi-Version Concurrency Control), el mecanismo que permite que las lecturas no bloqueen a las escrituras en motores modernos. Aprenderemos a monitorizar esperas de bloqueo y a resolver situaciones de deadlock de forma proactiva. Al finalizar el módulo, serás capaz de diseñar sistemas altamente concurrentes que mantengan la fluidez sin sacrificar la consistencia de los datos.",
        "contentEn": "In multi-user environments, deadlocks and lock contention are common problems that degrade performance. We will study SQL transaction isolation levels (Read Uncommitted, Read Committed, Repeatable Read, and Serializable) and how each affects concurrency and data integrity (dirty read, non-repeatable read, and phantom read phenomena).\n\nWe will analyze how internal locks work: row, page, and table locks. We will learn to identify queries that hold locks for too long and how to optimize them through shorter and ordered transactions. We will see the use of 'Optimistic Locking' vs. 'Pessimistic Locking' techniques and when to apply each in application design.\n\nWe will also study MVCC (Multi-Version Concurrency Control), the mechanism that allows reads not to block writes in modern engines. We will learn to monitor lock waits and resolve deadlock situations proactively. By the end of the module, you will be able to design highly concurrent systems that maintain fluidity without sacrificing data consistency.",
        "type": "text"
      },
      {
        "title": "Tuning de Bases de Datos Reales",
        "content": "El curso concluye con la aplicación práctica de todas las técnicas en un escenario de 'Database Tuning' del mundo real. Trabajaremos sobre una base de datos con millones de registros y consultas ineficientes que están provocando caídas en el sistema. Deberás realizar una auditoría completa, utilizando logs de consultas lentas (Slow Query Logs) para identificar los principales cuellos de botella.\n\nImplementarás cambios estructurales: rediseño de índices, particionamiento de tablas históricas y reescritura de procedimientos almacenados. Deberás ajustar parámetros del servidor (como el tamaño del buffer pool o la memoria de trabajo) para alinearlos con el hardware disponible y la carga de trabajo específica. Se realizarán pruebas de carga 'antes y después' para cuantificar la mejora en términos de latencia y throughput.\n\nFinalmente, presentarás un informe técnico detallando las optimizaciones realizadas, justificando cada decisión basada en métricas y planes de ejecución. Este proyecto te dará la confianza necesaria para enfrentarte a sistemas de datos críticos, convirtiéndote en un experto capaz de salvar aplicaciones mediante la optimización precisa y profesional de la base de datos.",
        "contentEn": "The course concludes with the practical application of all techniques in a real-world 'Database Tuning' scenario. We will work on a database with millions of records and inefficient queries that are causing system crashes. You must perform a complete audit, using Slow Query Logs to identify the main bottlenecks.\n\nYou will implement structural changes: index redesign, historical table partitioning, and stored procedure rewriting. You must adjust server parameters (such as buffer pool size or working memory) to align them with available hardware and the specific workload. 'Before and after' load tests will be performed to quantify improvement in terms of latency and throughput.\n\nFinally, you will present a technical report detailing the optimizations performed, justifying each decision based on metrics and execution plans. This project will give you the confidence necessary to face critical data systems, making you an expert capable of saving applications through precise and professional database optimization.",
        "type": "text"
      }
    ]
  },
  {
    "translationKey": "VUE",
    "category": "Web",
    "title": "Vue.js Masterclass",
    "titleEn": "Vue.js Masterclass",
    "description": "Crea interfaces modernas y reactivas con el framework progresivo.",
    "descriptionEn": "Build modern and reactive interfaces with the progressive framework.",
    "coverImage": "https://images.unsplash.com/photo-1547658719-da2b51169166?q=80&w=2064&auto=format&fit=crop",
    "modules": [
      {
        "title": "Vue Instance y Directivas",
        "content": "Vue.js es un framework progresivo que destaca por su facilidad de adopción y su sistema de reactividad reactiva. En este primer módulo, analizaremos la instancia de Vue y cómo se vincula al DOM. Entenderemos el concepto de 'Declarative Rendering' y cómo Vue utiliza una sintaxis de plantilla basada en HTML que es familiar para cualquier desarrollador web, facilitando la creación de interfaces dinámicas.\n\nEstudiaremos las directivas fundamentales de Vue: `v-bind` para enlace de atributos, `v-on` para gestión de eventos y `v-model` para el enlace de datos bidireccional en formularios. Veremos cómo las directivas de control de flujo como `v-if`, `v-else` y `v-for` permiten manipular la estructura del documento de forma reactiva, eliminando la necesidad de manipulación manual del DOM que suele ser fuente de errores.\n\nFinalmente, introduciremos las 'Computed Properties' y los 'Watchers'. Aprenderemos por qué es preferible usar propiedades computadas para lógica compleja que depende del estado, aprovechando su capacidad de cacheo para mejorar el rendimiento. Al concluir este módulo, el estudiante podrá construir aplicaciones sencillas pero potentes, sentando las bases para escalar hacia arquitecturas basadas en componentes.",
        "contentEn": "Vue.js is a progressive framework that stands out for its ease of adoption and reactive reactivity system. In this first module, we will analyze the Vue instance and how it binds to the DOM. We will understand the concept of 'Declarative Rendering' and how Vue uses an HTML-based template syntax that is familiar to any web developer, facilitating the creation of dynamic interfaces.\n\nWe will study fundamental Vue directives: `v-bind` for attribute binding, `v-on` for event management, and `v-model` for two-way data binding in forms. We will see how flow control directives like `v-if`, `v-else`, and `v-for` allow manipulating the document structure reactively, eliminating the need for manual DOM manipulation which is often a source of errors.\n\nFinally, we will introduce Computed Properties and Watchers. We will learn why it is preferable to use computed properties for complex logic that depends on state, taking advantage of their caching capability to improve performance. Upon concluding this module, the student will be able to build simple but powerful applications, laying the foundation for scaling towards component-based architectures.",
        "type": "text"
      },
      {
        "title": "Componentes y Props",
        "content": "La arquitectura basada en componentes es el corazón de Vue. Aprenderemos a dividir la interfaz en piezas pequeñas, independientes y reutilizables. Estudiaremos la estructura de los 'Single File Components' (.vue), que encapsulan el HTML, la lógica de JavaScript y los estilos CSS en un solo archivo, mejorando drásticamente la organización del código y la productividad del desarrollador.\n\nProfundizaremos en la comunicación entre componentes: el paso de datos hacia abajo mediante `props` y la comunicación hacia arriba mediante eventos personalizados con `$emit`. Entender este flujo unidireccional de datos es crucial para mantener la predecibilidad en aplicaciones grandes. También exploraremos el uso de 'Slots' para crear componentes altamente flexibles que pueden recibir contenido personalizado desde su padre.\n\nVeremos las mejores prácticas para nombrar componentes y cómo organizar la carpeta de `components`. Abordaremos el ciclo de vida de un componente (hooks como `created`, `mounted`, `updated`, `unmounted`), permitiéndonos ejecutar lógica en momentos precisos. Al finalizar este módulo, serás capaz de diseñar sistemas de diseño (Design Systems) propios y estructurar aplicaciones complejas de forma modular.",
        "contentEn": "Component-based architecture is the heart of Vue. We will learn to split the interface into small, independent, and reusable pieces. We will study the structure of Single File Components (.vue), which encapsulate HTML, JavaScript logic, and CSS styles in a single file, drastically improving code organization and developer productivity.\n\nWe will delve into communication between components: passing data down via `props` and communicating upwards via custom events with `$emit`. Understanding this unidirectional data flow is crucial for maintaining predictability in large applications. We will also explore the use of Slots to create highly flexible components that can receive custom content from their parent.\n\nWe will see best practices for naming components and how to organize the `components` folder. We will address a component's lifecycle (hooks like `created`, `mounted`, `updated`, `unmounted`), allowing us to execute logic at precise moments. By the end of this module, you will be able to design your own Design Systems and structure complex applications modularly.",
        "type": "text"
      },
      {
        "title": "Composition API",
        "content": "La Composition API, introducida en Vue 3, cambió la forma en que organizamos la lógica en componentes grandes y complejos. En lugar de agrupar el código por opciones (data, methods, computed), aprenderemos a agruparlo por funcionalidad utilizando la función `setup`. Veremos cómo esto facilita enormemente la reutilización de lógica mediante la creación de 'Composables'.\n\nEstudiaremos las nuevas primitivas de reactividad: `ref` para valores primitivos y `reactive` para objetos complejos. Aprenderemos a utilizar `toRefs` para mantener la reactividad al desestructurar objetos y cómo los nuevos hooks de ciclo de vida se integran en la Composition API. Veremos por qué este enfoque es mucho más amigable con TypeScript y cómo ayuda a evitar los problemas de escalabilidad de la Options API tradicional.\n\nTambién exploraremos el uso de `provide` e `inject` para evitar el 'prop drilling' en jerarquías profundas de componentes. Al concluir este módulo, dominarás la forma moderna y recomendada de trabajar con Vue 3, sintiéndote cómodo con la flexibilidad que ofrece para organizar el código de manera limpia y escalable.",
        "contentEn": "The Composition API, introduced in Vue 3, changed how we organize logic in large and complex components. Instead of grouping code by options (data, methods, computed), we will learn to group it by functionality using the `setup` function. We will see how this greatly facilitates logic reuse by creating 'Composables'.\n\nWe will study new reactivity primitives: `ref` for primitive values and `reactive` for complex objects. We will learn to use `toRefs` to maintain reactivity when destructuring objects and how new lifecycle hooks integrate into the Composition API. We will see why this approach is much more TypeScript-friendly and how it helps avoid the scalability issues of the traditional Options API.\n\nWe will also explore the use of `provide` and `inject` to avoid prop drilling in deep component hierarchies. Upon concluding this module, you will master the modern and recommended way of working with Vue 3, feeling comfortable with the flexibility it offers to organize code in a clean and scalable manner.",
        "type": "text"
      },
      {
        "title": "Vue Router",
        "content": "Single Page Applications (SPA) requieren un sistema de navegación fluido en el cliente. Vue Router es la librería oficial para gestionar rutas en Vue. Aprenderemos a configurar rutas básicas, rutas dinámicas con parámetros y rutas anidadas (children). Veremos cómo el router se integra perfectamente con el sistema de componentes de Vue mediante los componentes `<router-view>` y `<router-link>`.\n\nProfundizaremos en los 'Navigation Guards', funciones que permiten interceptar la navegación para tareas como la protección de rutas privadas (autenticación) o la carga de datos antes de mostrar la página. Estudiaremos cómo manejar estados de carga globales durante las transiciones y cómo personalizar las animaciones de cambio de página utilizando el componente `<transition>` de Vue.\n\nTambién abordaremos técnicas avanzadas como el 'Lazy Loading' de rutas, que permite dividir el código de la aplicación (code splitting) y cargar los componentes de cada página solo cuando el usuario navega a ella, mejorando drásticamente el tiempo de carga inicial. Al finalizar este módulo, serás capaz de construir aplicaciones web completas con múltiples vistas y una navegación profesional y segura.",
        "contentEn": "Single Page Applications (SPA) require a fluid client-side navigation system. Vue Router is the official library for managing routes in Vue. We will learn to configure basic routes, dynamic routes with parameters, and nested routes (children). We will see how the router perfectly integrates with Vue's component system using `<router-view>` and `<router-link>` components.\n\nWe will delve into Navigation Guards, functions that allow intercepting navigation for tasks such as protecting private routes (authentication) or loading data before showing the page. We will study how to manage global loading states during transitions and how to customize page change animations using Vue's `<transition>` component.\n\nWe will also address advanced techniques such as route Lazy Loading, which allows for application code splitting and loading each page's components only when the user navigates to it, drastically improving initial load time. By the end of this module, you will be able to build complete web applications with multiple views and professional, secure navigation.",
        "type": "text"
      },
      {
        "title": "Gestión de Estado con Pinia",
        "content": "A medida que la aplicación crece, gestionar el estado compartido entre muchos componentes se vuelve complejo. Pinia es la librería de gestión de estado moderna y oficial para Vue 3, reemplazando a Vuex. Aprenderemos a definir 'Stores', entendiendo sus tres pilares: `state` (los datos), `getters` (la lógica computada) y `actions` (los métodos para modificar el estado).\n\nVeremos cómo Pinia aprovecha la Composition API para ofrecer una sintaxis intuitiva y un soporte nativo excelente para TypeScript. Aprenderemos a organizar el estado de forma modular, creando diferentes stores para usuarios, productos, carrito, etc. Estudiaremos cómo las acciones pueden manejar lógica asíncrona como peticiones a una API, centralizando la lógica de negocio fuera de los componentes de UI.\n\nTambién exploraremos el uso de plugins en Pinia, como el de persistencia para guardar automáticamente el estado en `localStorage`. Al finalizar este módulo, tendrás el control total sobre el flujo de datos de tu aplicación, asegurando que la información sea consistente y fácil de gestionar en todo el sistema sin importar su complejidad.",
        "contentEn": "As the application grows, managing shared state among many components becomes complex. Pinia is the modern and official state management library for Vue 3, replacing Vuex. We will learn to define Stores, understanding their three pillars: `state` (data), `getters` (computed logic), and `actions` (methods to modify state).\n\nWe will see how Pinia leverages the Composition API to offer an intuitive syntax and excellent native support for TypeScript. We will learn to organize state modularly, creating different stores for users, products, cart, etc. We will study how actions can handle asynchronous logic like API requests, centralizing business logic outside of UI components.\n\nWe will also explore using plugins in Pinia, such as persistence to automatically save state to `localStorage`. By the end of this module, you will have total control over your application's data flow, ensuring information is consistent and easy to manage throughout the system regardless of its complexity.",
        "type": "text"
      },
      {
        "title": "Validación de Formularios",
        "content": "Los formularios son la principal vía de interacción del usuario. Aprenderemos a manejar entradas complejas, validación en tiempo real y estados de envío. Veremos cómo integrar librerías de validación como VeeValidate y Yup para definir reglas de validación robustas y descriptivas de forma declarativa, evitando código repetitivo y difícil de mantener.\n\nProfundizaremos en el enlace de datos con componentes de formulario personalizados, aprendiendo a implementar el patrón de `v-model` en nuestros propios widgets de entrada. Veremos cómo gestionar archivos (uploads), selectores dinámicos y formularios dinámicos donde los campos cambian según las selecciones previas del usuario.\n\nTambién abordaremos la gestión de errores del servidor y cómo mostrarlos de forma amigable al usuario. Estudiaremos la accesibilidad (A11y) en formularios para asegurar que todos los usuarios puedan interactuar con la app. Al concluir el módulo, serás un experto en la creación de interfaces de entrada de datos profesionales, seguras y con una excelente experiencia de usuario.",
        "contentEn": "Forms are the primary way of user interaction. We will learn to handle complex inputs, real-time validation, and submission states. We will see how to integrate validation libraries like VeeValidate and Yup to define robust and descriptive validation rules declaratively, avoiding repetitive and hard-to-maintain code.\n\nWe will delve into data binding with custom form components, learning to implement the `v-model` pattern in our own input widgets. We will see how to manage files (uploads), dynamic selectors, and dynamic forms where fields change based on the user's previous selections.\n\nWe will also address server error management and how to display them friendly to the user. We will study accessibility (A11y) in forms to ensure all users can interact with the app. Upon concluding the module, you will be an expert in creating professional, secure form interfaces with an excellent user experience.",
        "type": "text"
      },
      {
        "title": "Testing con Vitest",
        "content": "El testing es fundamental para asegurar que nuestra aplicación no se rompa al añadir nuevas funcionalidades. Vitest es la herramienta moderna de testing para Vue, ofreciendo una velocidad increíble y compatibilidad total con la configuración de Vite. Aprenderemos a escribir tests unitarios para funciones puras y composables, asegurando que la lógica lógica de negocio sea correcta.\n\nProfundizaremos en el testing de componentes utilizando 'Vue Test Utils'. Aprenderemos a montar componentes en un entorno aislado, simular eventos de usuario (clics, entradas de texto) y verificar que el DOM se actualice correctamente. Veremos cómo hacer 'mocking' de dependencias externas como llamadas a APIs o el router para que los tests sean rápidos y deterministas.\n\nTambién daremos un vistazo al testing de integración y de extremo a extremo (E2E) con herramientas como Playwright o Cypress. Al finalizar este módulo, tendrás la confianza de desplegar cambios en producción sabiendo que tu código está respaldado por una suite de pruebas sólida y automatizada.",
        "contentEn": "Testing is fundamental to ensuring our application doesn't break when adding new features. Vitest is the modern testing tool for Vue, offering incredible speed and full compatibility with Vite's configuration. We will learn to write unit tests for pure functions and composables, ensuring business logic is correct.\n\nWe will delve into component testing using 'Vue Test Utils'. We will learn to mount components in an isolated environment, simulate user events (clicks, text entries), and verify the DOM updates correctly. We will see how to mock external dependencies like API calls or the router so tests are fast and deterministic.\n\nWe will also take a look at integration and end-to-end (E2E) testing with tools like Playwright or Cypress. By the end of this module, you will have the confidence to deploy changes to production knowing your code is backed by a solid and automated test suite.",
        "type": "text"
      },
      {
        "title": "Despliegue de Single Page Apps",
        "content": "El despliegue es el paso final para que tu aplicación sea accesible al mundo. Aprenderemos a configurar el build de producción utilizando Vite, entendiendo cómo optimizar el tamaño de los archivos, minificar el código y gestionar los recursos estáticos (imágenes, fuentes). Veremos cómo configurar variables de entorno para diferentes despliegues.\n\nEstudiaremos estrategias de despliegue en plataformas modernas como Vercel, Netlify y Firebase Hosting, aprovechando sus capacidades de CI/CD para desplegar automáticamente al hacer push a GitHub. También veremos cómo configurar servidores tradicionales (Nginx/Apache) para manejar correctamente el ruteo de una Single Page App, evitando errores 404 al refrescar páginas internas.\n\nFinalmente, introduciremos conceptos de Server-Side Rendering (SSR) con Nuxt.js o hidratación parcial para mejorar el SEO y el rendimiento percibido (LCP). Al concluir el curso, habrás construido una aplicación robusta, testeada y optimizada, y poseerás todas las habilidades necesarias para liderar proyectos de desarrollo web frontend con Vue.js de forma profesional.",
        "contentEn": "Deployment is the final step for your application to be accessible to the world. We will learn to configure the production build using Vite, understanding how to optimize file size, minify code, and manage static assets (images, fonts). We will see how to configure environment variables for different deployments.\n\nWe will study deployment strategies on modern platforms like Vercel, Netlify, and Firebase Hosting, leveraging their CI/CD capabilities to deploy automatically when pushing to GitHub. We will also see how to configure traditional servers (Nginx/Apache) to correctly handle Single Page App routing, avoiding 404 errors when refreshing internal pages.\n\nFinally, we will introduce Server-Side Rendering (SSR) concepts with Nuxt.js or partial hydration to improve SEO and perceived performance (LCP). Upon concluding the course, you will have built a robust, tested, and optimized application, and you will possess all the skills necessary to lead frontend web development projects with Vue.js professionally.",
        "type": "text"
      }
    ]
  },
  {
    "translationKey": "ANGULAR",
    "category": "Web",
    "title": "Angular para Expertos",
    "titleEn": "Angular for Experts",
    "description": "Domina RxJS, Signals y la arquitectura de componentes en Angular.",
    "descriptionEn": "Master RxJS, Signals, and component architecture in Angular.",
    "coverImage": "https://images.unsplash.com/photo-1547658719-da2b51169166?q=80&w=2064&auto=format&fit=crop",
    "modules": [
      {
        "title": "Arquitectura de Angular",
        "content": "Angular es un framework robusto y de nivel empresarial mantenido por Google, diseñado para construir aplicaciones web escalables y de alto rendimiento. En este módulo, exploraremos la arquitectura fundamental basada en componentes, servicios y módulos. Entenderemos cómo el compilador Ahead-of-Time (AOT) optimiza nuestra aplicación antes de llegar al navegador, reduciendo drásticamente el tamaño del bundle.\n\nAnalizaremos el ciclo de vida de los componentes, desde `ngOnInit` hasta `ngOnDestroy`, aprendiendo dónde ejecutar lógica de inicialización y limpieza de recursos. Estudiaremos la sintaxis de plantillas de Angular, incluyendo el enlace de propiedades, el enlace de eventos y las directivas estructurales modernas como `@if` y `@for`. Veremos cómo la encapsulación de estilos de Angular permite mantener el CSS de los componentes aislado y manejable.\n\nFinalmente, introduciremos el sistema de Inyección de Dependencias (DI), una de las características más potentes de Angular que facilita el desacoplamiento de la lógica de negocio y hace que el código sea altamente testeable. Al concluir este módulo, el estudiante tendrá una visión clara de cómo se estructura una aplicación profesional en Angular y estará listo para abordar temas avanzados de reactividad.",
        "contentEn": "Angular is a robust, enterprise-grade framework maintained by Google, designed for building scalable, high-performance web applications. In this module, we will explore the core architecture based on components, services, and modules. We will understand how the Ahead-of-Time (AOT) compiler optimizes our application before it reaches the browser, drastically reducing bundle size.\n\nWe will analyze the component lifecycle, from `ngOnInit` to `ngOnDestroy`, learning where to execute initialization logic and resource cleanup. We will study Angular template syntax, including property binding, event binding, and modern structural directives like `@if` and `@for`. We will see how Angular's style encapsulation keeps component CSS isolated and manageable.\n\nFinally, we will introduce the Dependency Injection (DI) system, one of Angular's most powerful features that facilitates decoupling business logic and makes code highly testable. Upon concluding this module, the student will have a clear vision of how a professional Angular application is structured and will be ready to tackle advanced reactivity topics.",
        "type": "text"
      },
      {
        "title": "Signals y Reactividad Moderna",
        "content": "Angular Signals es la adición más importante al framework en años, proporcionando un nuevo modelo de reactividad granular que simplifica enormemente la gestión del estado. Aprenderemos a utilizar `signal` para valores mutables, `computed` para valores derivados y `effect` para disparar acciones secundarias ante cambios de estado. Veremos cómo esto mejora el rendimiento al reducir la necesidad de ejecutar ciclos de detección de cambios (Zone.js) en todo el árbol de componentes.\n\nCompararemos el enfoque tradicional de detección de cambios 'CheckAlways' frente a 'OnPush', y cómo los Signals se integran perfectamente con este último para ofrecer una experiencia de usuario extremadamente fluida. Estudiaremos patrones de diseño para gestionar el estado local y compartido utilizando solo Signals, reduciendo el boilerplate y mejorando la legibilidad del código frente a enfoques anteriores.\n\nTambién abordaremos la interoperabilidad entre Signals y Observables, aprendiendo a convertir flujos de datos asíncronos en señales reactivas de forma sencilla. Al finalizar este módulo, el estudiante dominará la forma moderna de desarrollar en Angular, aprovechando las últimas innovaciones para construir interfaces reactivas de próxima generación.",
        "contentEn": "Angular Signals is the most significant addition to the framework in years, providing a new granular reactivity model that greatly simplifies state management. We will learn to use `signal` for mutable values, `computed` for derived values, and `effect` to trigger secondary actions upon state changes. We will see how this improves performance by reducing the need to run change detection cycles (Zone.js) across the entire component tree.\n\nWe will compare the traditional 'CheckAlways' change detection approach vs. 'OnPush', and how Signals integrate perfectly with the latter to offer an extremely smooth user experience. We will study design patterns for managing local and shared state using only Signals, reducing boilerplate and improving code readability compared to previous approaches.\n\nWe will also address interoperability between Signals and Observables, learning to easily convert asynchronous data streams into reactive signals. By the end of this module, the student will master the modern way of developing in Angular, leveraging the latest innovations to build next-generation reactive interfaces.",
        "type": "text"
      },
      {
        "title": "Observables con RxJS",
        "content": "RxJS es el estándar para la programación reactiva funcional en el ecosistema Angular. En este módulo, profundizaremos en el concepto de Observables como flujos de datos en el tiempo. Aprenderemos a utilizar operadores fundamentales como `map`, `filter`, `switchMap` y `mergeMap` para transformar y orquestar eventos complejos, peticiones de red y datos de usuario de forma elegante.\n\nAnalizaremos la gestión de suscripciones para evitar fugas de memoria, utilizando el operador `takeUntil` o la tubería `async` en las plantillas, que automatiza el ciclo de vida de los observables. Estudiaremos sujetos especiales como `BehaviorSubject` y `ReplaySubject` para compartir estados entre diferentes partes de la aplicación de manera eficiente.\n\nTambién veremos cómo manejar errores en flujos reactivos de forma robusta utilizando `catchError` y estrategias de reintento. El dominio de RxJS es lo que diferencia a un desarrollador de Angular promedio de un experto, ya que permite manejar la asincronía de forma declarativa y potente. Al concluir este módulo, serás capaz de resolver cualquier problema de flujo de datos, por complejo que sea.",
        "contentEn": "RxJS is the standard for functional reactive programming in the Angular ecosystem. In this module, we will delve into the concept of Observables as data streams over time. We will learn to use fundamental operators like `map`, `filter`, `switchMap`, and `mergeMap` to elegantly transform and orchestrate complex events, network requests, and user data.\n\nWe will analyze subscription management to avoid memory leaks, using the `takeUntil` operator or the `async` pipe in templates, which automates observable lifecycles. We will study special subjects like `BehaviorSubject` and `ReplaySubject` to share states efficiently across different parts of the application.\n\nWe will also see how to robustly handle errors in reactive streams using `catchError` and retry strategies. Mastering RxJS is what differentiates an average Angular developer from an expert, as it allows for handling asynchrony declaratively and powerfully. Upon concluding this module, you will be able to solve any data flow problem, no matter how complex.",
        "type": "text"
      },
      {
        "title": "Dependency Injection Avanzada",
        "content": "La Inyección de Dependencias (DI) es la columna vertebral de la arquitectura de Angular. En este módulo, exploraremos técnicas avanzadas para proveer y consumir dependencias. Aprenderemos a utilizar `InjectionToken` para inyectar valores que no son clases, como configuraciones o constantes globales. Veremos cómo crear proveedores de fábrica (`factory providers`) para configurar servicios de forma dinámica según el entorno.\n\nAnalizaremos la jerarquía de inyectores de Angular: desde el inyector de plataforma hasta el inyector de componente. Entenderemos el concepto de 'View Hierarchical DI' y cómo permite crear servicios que tienen el mismo ciclo de vida que un componente específico, permitiendo un estado aislado y encapsulado. Estudiaremos el uso de multi-providers para extender funcionalidades de Angular de forma modular.\n\nTambién abordaremos la función `inject()`, una forma moderna e imperativa de obtener dependencias fuera del constructor, que mejora la compatibilidad con TypeScript y facilita la creación de funciones de utilidad reutilizables. Al finalizar este módulo, serás un experto en el diseño de servicios y en la gestión de dependencias, lo que resultará en aplicaciones mucho más flexibles, mantenibles y fáciles de testear.",
        "contentEn": "Dependency Injection (DI) is the backbone of Angular architecture. In this module, we will explore advanced techniques for providing and consuming dependencies. We will learn to use `InjectionToken` to inject non-class values like configurations or global constants. We will see how to create factory providers to dynamically configure services based on the environment.\n\nWe will analyze Angular's injector hierarchy: from the platform injector to the component injector. We will understand the concept of 'View Hierarchical DI' and how it allows creating services that have the same lifecycle as a specific component, enabling isolated and encapsulated state. We will study the use of multi-providers to modularly extend Angular functionalities.\n\nWe will also address the `inject()` function, a modern and imperative way to obtain dependencies outside the constructor, which improves TypeScript compatibility and facilitates creating reusable utility functions. By the end of this module, you will be an expert in service design and dependency management, resulting in much more flexible, maintainable, and easy-to-test applications.",
        "type": "text"
      },
      {
        "title": "Estrategias de Routing",
        "content": "El ruteo es el corazón de la navegación en aplicaciones Angular de gran escala. Aprenderemos a configurar sistemas de rutas complejos, incluyendo rutas hijas (nested routes) y carga perezosa (`lazy loading`) mediante la sintaxis moderna de `loadComponent` o `loadChildren`. Veremos cómo esto optimiza el rendimiento inicial cargando solo el código necesario para la vista actual.\n\nProfundizaremos en los 'Route Guards' para proteger el acceso a rutas basadas en la autenticación o permisos del usuario, y en los 'Resolvers' para precargar datos críticos de una API antes de que se active el componente, eliminando estados de carga parpadeantes. Estudiaremos cómo manejar parámetros de ruta dinámicos y fragmentos de URL para una navegación rica.\n\nTambién exploraremos la gestión de eventos del router para implementar barras de progreso globales y cómo utilizar la estrategia de navegación `CanDeactivate` para prevenir la pérdida de datos no guardados en formularios. Al concluir este módulo, serás capaz de diseñar flujos de usuario complejos y robustos, asegurando una experiencia de navegación rápida y segura en cualquier dispositivo.",
        "contentEn": "Routing is the heart of navigation in large-scale Angular applications. We will learn to configure complex routing systems, including nested routes and lazy loading using modern `loadComponent` or `loadChildren` syntax. We will see how this optimizes initial performance by loading only the code necessary for the current view.\n\nWe will delve into Route Guards to protect route access based on authentication or user permissions, and Resolvers to preload critical data from an API before the component is activated, eliminating flickering loading states. We will study how to handle dynamic route parameters and URL fragments for rich navigation.\n\nWe will also explore router event management to implement global progress bars and how to use the `CanDeactivate` navigation strategy to prevent loss of unsaved form data. Upon concluding this module, you will be able to design complex and robust user flows, ensuring a fast and secure navigation experience on any device.",
        "type": "text"
      },
      {
        "title": "Formularios Reactivos",
        "content": "Los Reactive Forms ofrecen un enfoque potente y fuertemente tipado para manejar formularios complejos en Angular. Aprenderemos a utilizar `FormBuilder`, `FormGroup` y `FormControl` para crear estructuras de datos de formulario que se sincronizan con la UI de forma predecible. Veremos cómo validar datos de forma sincrónica y asíncrona (por ejemplo, verificando si un nombre de usuario ya existe en el servidor).\n\nProfundizaremos en la creación de validadores personalizados y en la gestión de estados de error dinámicos. Aprenderemos a utilizar `FormArray` para manejar listas dinámicas de campos, permitiendo al usuario añadir o quitar elementos del formulario en tiempo real. Veremos cómo escuchar cambios de valor en tiempo real para implementar funcionalidades como autoguardado o búsqueda instantánea.\n\nTambién abordaremos la integración de formularios con componentes personalizados mediante la interfaz `ControlValueAccessor`, permitiendo que nuestros propios widgets de UI se comporten como ciudadanos de primera clase dentro del ecosistema de formularios de Angular. Al finalizar este módulo, serás capaz de construir interfaces de entrada de datos empresariales, seguras y con una validación impecable.",
        "contentEn": "Reactive Forms offer a powerful and strongly typed approach to handling complex forms in Angular. We will learn to use `FormBuilder`, `FormGroup`, and `FormControl` to create form data structures that synchronize predictably with the UI. We will see how to validate data synchronously and asynchronously (e.g., verifying if a username already exists on the server).\n\nWe will delve into creating custom validators and managing dynamic error states. We will learn to use `FormArray` to handle dynamic field lists, allowing the user to add or remove form elements in real-time. We will see how to listen to value changes in real-time to implement features like autosave or instant search.\n\nWe will also address form integration with custom components through the `ControlValueAccessor` interface, allowing our own UI widgets to behave as first-class citizens within the Angular forms ecosystem. By the end of this module, you will be able to build enterprise-grade data entry interfaces that are secure and impeccably validated.",
        "type": "text"
      },
      {
        "title": "Stand-alone Components",
        "content": "Stand-alone Components representan el futuro de Angular, eliminando la necesidad de los tradicionales `NgModules`. Aprenderemos a crear aplicaciones más ligeras y modulares donde cada componente declara sus propias dependencias. Veremos cómo esta simplificación reduce el boilerplate y hace que el aprendizaje y la arquitectura de la aplicación sean mucho más intuitivos.\n\nEstudiaremos el proceso de migración de aplicaciones basadas en módulos a aplicaciones stand-alone, analizando las mejores prácticas para refactorizar grandes bases de código de forma segura. Aprenderemos a utilizar `provideRouter` y `provideHttpClient` en la configuración principal (`bootstrapApplication`) para inicializar los servicios globales sin necesidad de módulos raíz.\n\nTambién exploraremos cómo los componentes independientes facilitan la creación de librerías y la integración con herramientas de terceros. Veremos cómo esta nueva arquitectura mejora la experiencia de desarrollo al hacer que los componentes sean más fáciles de entender de forma aislada. Al concluir este módulo, dominarás la estructura de archivos y componentes recomendada para todos los nuevos proyectos de Angular.",
        "contentEn": "Stand-alone Components represent the future of Angular, eliminating the need for traditional `NgModules`. We will learn to create lighter, more modular applications where each component declares its own dependencies. We will see how this simplification reduces boilerplate and makes application learning and architecture much more intuitive.\n\nWe will study the migration process of module-based applications to stand-alone applications, analyzing best practices for safely refactoring large codebases. We will learn to use `provideRouter` and `provideHttpClient` in the main configuration (`bootstrapApplication`) to initialize global services without needing root modules.\n\nWe will also explore how independent components facilitate library creation and third-party integration. We will see how this new architecture improves the development experience by making components easier to understand in isolation. Upon concluding this module, you will master the recommended file and component structure for all new Angular projects.",
        "type": "text"
      },
      {
        "title": "Optimización y SSR",
        "content": "La optimización del rendimiento y el SEO son críticos para el éxito de una aplicación web moderna. Aprenderemos técnicas para mejorar el Core Web Vitals, centrándonos en reducir el tiempo de carga (LCP) y la estabilidad visual (CLS). Estudiaremos la hidratación progresiva y cómo Angular optimiza el renderizado inicial para que la aplicación se sienta instantánea.\n\nProfundizaremos en el Server-Side Rendering (SSR) utilizando Angular Universal (ahora integrado en el core). Veremos cómo renderizar la aplicación en el servidor para que los buscadores puedan indexar el contenido fácilmente y los usuarios vean la página antes de que el JavaScript se descargue por completo. Aprenderemos a manejar la transferencia de estado del servidor al cliente para evitar parpadeos innecesarios.\n\nFinalmente, abordaremos técnicas de optimización del bundle como el 'Tree Shaking' y la configuración de presupuestos de tamaño (budgets) en el CLI de Angular. Veremos cómo desplegar aplicaciones optimizadas en la nube y configurar estrategias de caché eficaces. Al finalizar el curso, habrás construido una aplicación empresarial completa, reactiva, testeada y con un rendimiento de élite, preparada para escalar a millones de usuarios.",
        "contentEn": "Performance optimization and SEO are critical to the success of a modern web application. We will learn techniques to improve Core Web Vitals, focusing on reducing load time (LCP) and visual stability (CLS). We will study progressive hydration and how Angular optimizes initial rendering so the application feels instantaneous.\n\nWe will delve into Server-Side Rendering (SSR) using Angular Universal (now integrated into core). We will see how to render the application on the server so search engines can easily index content and users see the page before JavaScript completely downloads. We will learn to handle server-to-client state transfer to avoid unnecessary flickers.\n\nFinally, we will address bundle optimization techniques like Tree Shaking and configuring size budgets in the Angular CLI. We will see how to deploy optimized applications in the cloud and configure effective cache strategies. Upon finishing the course, you will have built a complete, reactive, tested enterprise application with elite performance, ready to scale to millions of users.",
        "type": "text"
      }
    ]
  },
  {
    "translationKey": "NEXTJS",
    "category": "Web",
    "title": "Next.js con App Router",
    "titleEn": "Next.js with App Router",
    "description": "Domina Server Components y SSR con el framework líder de React.",
    "descriptionEn": "Master Server Components and SSR with the leading React framework.",
    "coverImage": "https://images.unsplash.com/photo-1618477388954-7852f32655ec?q=80&w=1964&auto=format&fit=crop",
    "modules": [
      {
        "title": "Fundamentos de Next.js",
        "content": "Next.js ha evolucionado significativamente con la introducción del App Router, marcando un antes y un después en el ecosistema de React. En este módulo, exploraremos los fundamentos del framework, centrándonos en cómo combina lo mejor de React con una infraestructura de servidor potente. Aprenderemos sobre la arquitectura de archivos y cómo Next.js optimiza automáticamente nuestras aplicaciones para el rendimiento y el SEO desde el primer momento.\n\nLa arquitectura de Next.js permite un control granular sobre el ciclo de vida de la aplicación. Veremos cómo el compilador de Next.js utiliza técnicas avanzadas como el 'code splitting' automático para cargar solo el código necesario para la ruta actual. Esto reduce drásticamente el tiempo de carga inicial y mejora la interactividad, especialmente en dispositivos con recursos limitados.\n\nFinalmente, entenderemos la importancia del renderizado híbrido. Next.js no nos obliga a elegir entre estático y dinámico para toda la aplicación; podemos decidir por cada ruta o incluso por cada componente. Esta flexibilidad es lo que hace que Next.js sea la opción preferida para proyectos que van desde blogs sencillos hasta plataformas de e-commerce complejas con millones de usuarios.",
        "contentEn": "Next.js has evolved significantly with the introduction of the App Router, marking a before and after in the React ecosystem. In this module, we will explore the fundamentals of the framework, focusing on how it combines the best of React with a powerful server infrastructure. We will learn about file architecture and how Next.js automatically optimizes our applications for performance and SEO from day one.\n\nThe Next.js architecture allows granular control over the application lifecycle. We will see how the Next.js compiler uses advanced techniques such as automatic code splitting to load only the code necessary for the current route. This drastically reduces initial load time and improves interactivity, especially on devices with limited resources.\n\nFinally, we will understand the importance of hybrid rendering. Next.js doesn't force us to choose between static and dynamic for the entire application; we can decide per route or even per component. This flexibility is what makes Next.js the preferred choice for projects ranging from simple blogs to complex e-commerce platforms with millions of users.",
        "type": "text"
      },
      {
        "title": "App Router y Routing",
        "content": "El App Router es el nuevo estándar para el ruteo en Next.js, construido sobre los React Server Components. Veremos cómo definir rutas utilizando carpetas y archivos especiales como page.js, layout.js y loading.js. Entenderemos cómo el ruteo basado en archivos facilita la creación de interfaces complejas y anidadas, permitiendo una gestión del estado de la interfaz mucho más limpia.\n\nLos Layouts son una pieza fundamental del App Router, ya que permiten compartir UI entre múltiples rutas sin que se vuelvan a renderizar innecesariamente. Aprenderemos a manejar layouts anidados y cómo utilizar los 'Route Groups' para organizar nuestro proyecto de forma lógica sin afectar a la estructura de la URL pública. Esto mejora la mantenibilidad de proyectos a gran escala.\n\nTambién abordaremos la gestión de estados de carga y errores de forma declarativa. Mediante el uso de archivos loading.js y error.js, Next.js nos permite ofrecer una experiencia de usuario fluida incluso cuando las peticiones de red son lentas. El ruteo dinámico y la captura de rutas (Catch-all Segments) completarán nuestra base técnica en este módulo.",
        "contentEn": "The App Router is the new standard for routing in Next.js, built upon React Server Components. We will see how to define routes using folders and special files such as page.js, layout.js, and loading.js. We will understand how file-based routing facilitates the creation of complex and nested interfaces, allowing for much cleaner UI state management.\n\nLayouts are a fundamental piece of the App Router, as they allow sharing UI across multiple routes without unnecessary re-rendering. We will learn to handle nested layouts and how to use 'Route Groups' to organize our project logically without affecting the public URL structure. This improves maintainability for large-scale projects.\n\nWe will also address loading and error states declaratively. By using loading.js and error.js files, Next.js allows us to provide a fluid user experience even when network requests are slow. Dynamic routing and catch-all segments will complete our technical foundation in this module.",
        "type": "text"
      },
      {
        "title": "Server vs Client Components",
        "content": "Una de las innovaciones más importantes de Next.js es la distinción entre Server Components y Client Components. Aprenderemos cuándo utilizar cada uno para minimizar el JavaScript enviado al cliente y mejorar la interactividad. Veremos cómo los Server Components permiten acceder directamente a bases de datos y otros recursos del servidor sin necesidad de APIs intermedias.\n\nEntenderemos el concepto de 'Hydration' y por qué los Server Components no se hidratan en el cliente, lo que reduce drásticamente el TBT (Total Blocking Time). Estudiaremos los patrones de composición adecuados para mezclar ambos tipos de componentes, asegurando que los componentes interactivos del cliente no rompan la eficiencia del renderizado en el servidor.\n\nFinalmente, analizaremos las ventajas de seguridad que ofrecen los Server Components. Al ejecutar el código sensible exclusivamente en el servidor, evitamos exponer claves de API o lógica de negocio crítica al navegador del usuario. Este cambio de paradigma requiere una nueva forma de pensar el diseño de componentes en React.",
        "contentEn": "One of the most important innovations in Next.js is the distinction between Server Components and Client Components. We will learn when to use each to minimize the JavaScript sent to the client and improve interactivity. We will see how Server Components allow direct access to databases and other server resources without the need for intermediate APIs.\n\nWe will understand the concept of 'Hydration' and why Server Components do not hydrate on the client, which drastically reduces TBT (Total Blocking Time). We will study proper composition patterns to mix both types of components, ensuring that interactive client components do not break server rendering efficiency.\n\nFinally, we will analyze the security advantages offered by Server Components. By executing sensitive code exclusively on the server, we avoid exposing API keys or critical business logic to the user's browser. This paradigm shift requires a new way of thinking about component design in React.",
        "type": "text"
      },
      {
        "title": "Data Fetching y Caching",
        "content": "La obtención de datos (Data Fetching) en Next.js es extremadamente eficiente gracias al uso de fetch extendido. Exploraremos las diferentes estrategias de renderizado: Static Site Generation (SSG), Server-Side Rendering (SSR) e Incremental Static Regeneration (ISR). Veremos cómo el sistema de caché de Next.js permite que nuestras aplicaciones sean increíblemente rápidas y escalables.\n\nEl almacenamiento en caché (Request Memoization) y la revalidación de datos son conceptos clave. Aprenderemos a utilizar etiquetas de caché para invalidar datos de forma selectiva y cómo configurar tiempos de revalidación para asegurar que el contenido esté siempre actualizado sin sacrificar el rendimiento. Esto es vital para aplicaciones que manejan datos en tiempo real.\n\nTambién abordaremos el manejo de datos en el cliente cuando sea necesario, utilizando librerías como SWR o React Query en combinación con las capacidades nativas de Next.js. El objetivo es construir una estrategia de datos robusta que minimice la latencia y maximice la disponibilidad de la información para el usuario final.",
        "contentEn": "Data Fetching in Next.js is extremely efficient thanks to the use of extended fetch. We will explore different rendering strategies: Static Site Generation (SSG), Server-Side Rendering (SSR), and Incremental Static Regeneration (ISR). We will see how the Next.js caching system allows our applications to be incredibly fast and scalable.\n\nRequest Memoization and data revalidation are key concepts. We will learn to use cache tags to selectively invalidate data and how to configure revalidation times to ensure content is always up to date without sacrificing performance. This is vital for applications handling real-time data.\n\nWe will also address client-side data handling when necessary, using libraries like SWR or React Query in combination with Next.js's native capabilities. The goal is to build a robust data strategy that minimizes latency and maximizes information availability for the end user.",
        "type": "text"
      },
      {
        "title": "Server Actions",
        "content": "Server Actions permiten manejar mutaciones de datos de forma declarativa y segura directamente desde componentes de React. Aprenderemos a definir funciones que se ejecutan exclusivamente en el servidor y cómo integrarlas con formularios. Esto simplifica enormemente el desarrollo fullstack, eliminando la necesidad de crear y mantener múltiples endpoints de API REST.\n\nVeremos cómo Server Actions se integran con el ecosistema de Next.js, permitiendo revalidar rutas o redireccionar al usuario tras una mutación exitosa. Estudiaremos el manejo de estados de formulario (pending states) y cómo mostrar feedback al usuario de forma elegante sin recargar la página, manteniendo una experiencia de Single Page Application.\n\nAdemás, analizaremos la seguridad en Server Actions. Al ser funciones que se invocan desde el cliente pero se ejecutan en el servidor, es crucial implementar validaciones de esquemas (con librerías como Zod) y controles de autorización robustos. Aprenderemos a proteger nuestras mutaciones contra ataques comunes y accesos no autorizados.",
        "contentEn": "Server Actions allow for declarative and secure data mutations directly from React components. We will learn to define functions that execute exclusively on the server and how to integrate them with forms. This greatly simplifies fullstack development, eliminating the need to create and maintain multiple REST API endpoints.\n\nWe will see how Server Actions integrate with the Next.js ecosystem, allowing for route revalidation or user redirection after a successful mutation. We will study form pending states and how to show feedback to the user elegantly without reloading the page, maintaining a Single Page Application experience.\n\nAdditionally, we will analyze security in Server Actions. Since these are functions invoked from the client but executed on the server, it is crucial to implement schema validations (with libraries like Zod) and robust authorization controls. We will learn to protect our mutations against common attacks and unauthorized access.",
        "type": "text"
      },
      {
        "title": "Middleware y Autenticación",
        "content": "El Middleware de Next.js ofrece una capa de control sobre todas las peticiones que llegan a la aplicación. Veremos cómo utilizarlo para implementar autenticación, protección de rutas y redirecciones dinámicas basadas en cookies o cabeceras. Esta ejecución en el 'Edge' permite tomar decisiones de ruteo de forma extremadamente rápida.\n\nExploraremos la integración con servicios de identidad externos como NextAuth.js o Clerk. Aprenderemos a gestionar sesiones de usuario, JWTs y cómo propagar la identidad del usuario de forma segura a través de Server y Client Components. La seguridad es una prioridad absoluta en cualquier aplicación profesional moderna.\n\nFinalmente, abordaremos técnicas de protección contra ataques CSRF y la configuración de cabeceras de seguridad. Entenderemos cómo el Middleware puede ayudar a prevenir el acceso a áreas administrativas o de usuario privado, asegurando que cada petición esté debidamente autorizada antes de procesar cualquier lógica de negocio costosa.",
        "contentEn": "Next.js Middleware offers a control layer over all requests coming to the application. We will see how to use it to implement authentication, route protection, and dynamic redirects based on cookies or headers. This execution at the 'Edge' allows for extremely fast routing decisions.\n\nWe will explore integration with external identity services like NextAuth.js or Clerk. We will learn to manage user sessions, JWTs, and how to securely propagate user identity through Server and Client Components. Security is an absolute priority in any modern professional application.\n\nFinally, we will address CSRF protection techniques and security header configuration. We will understand how Middleware can help prevent access to administrative or private user areas, ensuring that each request is properly authorized before processing any costly business logic.",
        "type": "text"
      },
      {
        "title": "Optimización de Imágenes y Fuentes",
        "content": "El rendimiento web es crítico, y Next.js ofrece herramientas integradas para optimizar recursos de forma automática. Estudiaremos el componente Image para el redimensionamiento inteligente, la conversión a formatos modernos como WebP y la carga perezosa. Estas optimizaciones son clave para obtener puntuaciones perfectas en Core Web Vitals y mejorar el SEO.\n\nAnalizaremos cómo next/font optimiza la carga de fuentes de forma local, eliminando los saltos de diseño (Layout Shift) al evitar la descarga de fuentes externas durante el renderizado. Veremos cómo configurar fuentes personalizadas y de Google Fonts con un impacto mínimo en el rendimiento, asegurando una tipografía perfecta desde el primer frame.\n\nTambién exploraremos la optimización de scripts de terceros y metadatos dinámicos. Aprenderemos a utilizar el componente Script para cargar bibliotecas externas sin bloquear el renderizado principal y cómo la API de Metadata de Next.js permite gestionar títulos, descripciones y etiquetas Open Graph de forma eficiente para cada página.",
        "contentEn": "Web performance is critical, and Next.js offers built-in tools to automatically optimize resources. We will study the Image component for intelligent resizing, conversion to modern formats like WebP, and lazy loading. These optimizations are key to achieving perfect Core Web Vitals scores and improving SEO.\n\nWe will analyze how next/font optimizes font loading locally, eliminating Layout Shift by avoiding external font downloads during rendering. We will see how to configure custom and Google Fonts with minimal performance impact, ensuring perfect typography from the first frame.\n\nWe will also explore third-party script optimization and dynamic metadata. We will learn to use the Script component to load external libraries without blocking the main render and how the Next.js Metadata API allows for efficient management of titles, descriptions, and Open Graph tags for each page.",
        "type": "text"
      },
      {
        "title": "Proyecto: E-commerce Fullstack",
        "content": "En el proyecto final, construiremos un E-commerce completo y funcional. Integraremos una pasarela de pago real o simulada, gestión de inventario sincronizada y un panel de administración para gestionar productos y pedidos. Aplicaremos todos los conceptos aprendidos durante el curso para entregar una aplicación profesional lista para el mundo real.\n\nUtilizaremos una arquitectura limpia, separando la lógica de negocio de los componentes visuales. Implementaremos búsquedas filtradas por categorías, carritos de compra persistentes y flujos de checkout seguros. El proyecto pondrá a prueba nuestra capacidad para orquestar Server Components, Server Actions y sistemas de caché complejos de forma coherente.\n\nFinalmente, realizaremos pruebas de rendimiento y accesibilidad antes de desplegar la aplicación en Vercel. Aprenderemos a configurar variables de entorno y a monitorizar el tráfico y los errores en producción. Este proyecto final será la pieza estrella de tu portafolio, demostrando tu maestría en el desarrollo web moderno con Next.js.",
        "contentEn": "In the final project, we will build a complete and functional E-commerce site. We will integrate a real or simulated payment gateway, synchronized inventory management, and an administration panel to manage products and orders. We will apply all the concepts learned during the course to deliver a professional application ready for the real world.\n\nWe will use a clean architecture, separating business logic from visual components. We will implement filtered searches by category, persistent shopping carts, and secure checkout flows. The project will test our ability to orchestrate Server Components, Server Actions, and complex caching systems coherently.\n\nFinally, we will perform performance and accessibility tests before deploying the application to Vercel. We will learn to configure environment variables and monitor traffic and errors in production. This final project will be the star piece of your portfolio, demonstrating your mastery of modern web development with Next.js.",
        "type": "text"
      }
    ]
  },
  {
    "translationKey": "SVELTE",
    "category": "Web",
    "title": "Svelte y SvelteKit",
    "titleEn": "Svelte and SvelteKit",
    "description": "Aprende el framework que compila tus componentes para un rendimiento máximo.",
    "descriptionEn": "Learn the framework that compiles your components for maximum performance.",
    "coverImage": "https://images.unsplash.com/photo-1547658719-da2b51169166?q=80&w=2064&auto=format&fit=crop",
    "modules": [
      {
        "title": "Introducción a Svelte",
        "content": "Introducción a Svelte",
        "contentEn": "Introduction to Svelte",
        "type": "text"
      },
      {
        "title": "Reactividad y Stores",
        "content": "Reactividad y Stores",
        "contentEn": "Reactivity and Stores",
        "type": "text"
      },
      {
        "title": "Props y Eventos",
        "content": "Props y Eventos",
        "contentEn": "Props and Events",
        "type": "text"
      },
      {
        "title": "Ciclo de Vida de Componentes",
        "content": "Ciclo de Vida de Componentes",
        "contentEn": "Component Lifecycle",
        "type": "text"
      },
      {
        "title": "Introducción a SvelteKit",
        "content": "Introducción a SvelteKit",
        "contentEn": "Introduction to SvelteKit",
        "type": "text"
      },
      {
        "title": "Routing y Carga de Datos",
        "content": "Routing y Carga de Datos",
        "contentEn": "Routing and Data Loading",
        "type": "text"
      },
      {
        "title": "Adapters y Despliegue",
        "content": "Adapters y Despliegue",
        "contentEn": "Adapters and Deployment",
        "type": "text"
      },
      {
        "title": "Proyecto de Alto Rendimiento",
        "content": "Proyecto de Alto Rendimiento",
        "contentEn": "High-Performance Project",
        "type": "text"
      }
    ]
  },
  {
    "translationKey": "GOLANG",
    "category": "Programming",
    "title": "Go para Backend",
    "titleEn": "Go for Backend",
    "description": "Crea servicios backend concurrentes y eficientes con el lenguaje de Google.",
    "descriptionEn": "Create concurrent and efficient backend services with Google's language.",
    "coverImage": "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?q=80&w=2069&auto=format&fit=crop",
    "modules": [
      {
        "title": "Sintaxis y Tipos en Go",
        "content": "Sintaxis y Tipos en Go",
        "contentEn": "Go Syntax and Types",
        "type": "text"
      },
      {
        "title": "Estructuras e Interfaces",
        "content": "Estructuras e Interfaces",
        "contentEn": "Structs and Interfaces",
        "type": "text"
      },
      {
        "title": "Concurrencia: Goroutines",
        "content": "Concurrencia: Goroutines",
        "contentEn": "Concurrency: Goroutines",
        "type": "text"
      },
      {
        "title": "Channels y Select",
        "content": "Channels y Select",
        "contentEn": "Channels and Select",
        "type": "text"
      },
      {
        "title": "Creación de Servidores HTTP",
        "content": "Creación de Servidores HTTP",
        "contentEn": "Building HTTP Servers",
        "type": "text"
      },
      {
        "title": "Trabajando con SQL en Go",
        "content": "Trabajando con SQL en Go",
        "contentEn": "Working with SQL in Go",
        "type": "text"
      },
      {
        "title": "Testing y Benchmarking",
        "content": "Testing y Benchmarking",
        "contentEn": "Testing and Benchmarking",
        "type": "text"
      },
      {
        "title": "Arquitectura Hexagonal en Go",
        "content": "Arquitectura Hexagonal en Go",
        "contentEn": "Hexagonal Architecture in Go",
        "type": "text"
      }
    ]
  },
  {
    "translationKey": "RUST",
    "category": "Programming",
    "title": "Rust para Sistemas",
    "titleEn": "Rust for Systems",
    "description": "Domina la seguridad de memoria y el rendimiento extremo con Rust.",
    "descriptionEn": "Master memory safety and extreme performance with Rust.",
    "coverImage": "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?q=80&w=2069&auto=format&fit=crop",
    "modules": [
      {
        "title": "Conceptos de Ownership",
        "content": "Rust es un lenguaje de programación de sistemas que garantiza la seguridad de memoria sin necesidad de un recolector de basura. El concepto de 'Ownership' (propiedad) es el corazón de Rust y lo que lo diferencia de lenguajes como C++ o Java. Aprenderemos las tres reglas de oro que permiten al compilador gestionar la memoria de forma eficiente y segura, eliminando errores comunes en tiempo de compilación.\n\nLa propiedad asegura que cada recurso tenga un único dueño en un momento dado. Veremos cómo el concepto de 'Move' transfiere la propiedad de una variable a otra y cómo el 'Scope' determina cuándo un recurso debe ser liberado automáticamente. Este sistema de gestión de memoria determinista elimina las pausas impredecibles de los recolectores de basura tradicionales, algo vital en sistemas de tiempo real.\n\nFinalmente, entenderemos por qué Rust es la elección ideal para infraestructuras críticas. Al garantizar la ausencia de punteros nulos y desbordamientos de búfer sin penalización de rendimiento, Rust permite construir software que es a la vez extremadamente rápido y seguro por diseño. Este módulo sienta las bases conceptuales para dominar el resto del lenguaje.",
        "contentEn": "Rust is a systems programming language that guarantees memory safety without needing a garbage collector. The 'Ownership' concept is the heart of Rust and what sets it apart from languages like C++ or Java. We will learn the three golden rules that allow the compiler to manage memory efficiently and safely, eliminating common errors at compile time.\n\nOwnership ensures that each resource has a single owner at any given time. We will see how the 'Move' concept transfers ownership from one variable to another and how 'Scope' determines when a resource should be automatically released. This deterministic memory management system eliminates the unpredictable pauses of traditional garbage collectors, which is vital in real-time systems.\n\nFinally, we will understand why Rust is the ideal choice for critical infrastructure. By guaranteeing the absence of null pointers and buffer overflows without performance penalties, Rust allows for building software that is both extremely fast and secure by design. This module sets the conceptual foundation for mastering the rest of the language.",
        "type": "text"
      },
      {
        "title": "Borrowing y Lifetimes",
        "content": "El 'Borrowing' (préstamo) y los 'Lifetimes' (ciclos de vida) permiten que múltiples partes del código accedan a los datos sin violar las reglas de propiedad. Estudiaremos la diferencia entre referencias inmutables, que permiten múltiples lectores, y referencias mutables, que aseguran un único escritor. El 'borrow checker' es el componente del compilador encargado de validar estas reglas de acceso.\n\nAnalizaremos cómo los 'Lifetimes' aseguran que las referencias sean siempre válidas y nunca apunten a memoria ya liberada. Aunque Rust suele inferir los ciclos de vida de forma automática, aprenderemos a utilizar anotaciones explícitas cuando la lógica de préstamo se vuelve compleja. Entender este sistema es fundamental para evitar el 'dangling pointer' y otros fallos de memoria clásicos.\n\nTambién exploraremos el concepto de 'Slices', que permiten referenciar una parte contigua de una colección sin copiar los datos. Veremos cómo el uso inteligente de préstamos y slices puede optimizar drásticamente el uso de memoria y CPU en aplicaciones de procesamiento de datos masivos. Al finalizar este módulo, serás capaz de escribir código Rust idiomático y eficiente.",
        "contentEn": "The 'Borrowing' and 'Lifetimes' concepts allow multiple parts of the code to access data without violating ownership rules. We will study the difference between immutable references, which allow multiple readers, and mutable references, which ensure a single writer. The 'borrow checker' is the compiler component responsible for validating these access rules.\n\nWe will analyze how 'Lifetimes' ensure that references are always valid and never point to already released memory. Although Rust usually infers lifecycles automatically, we will learn to use explicit annotations when borrowing logic becomes complex. Understanding this system is fundamental to avoiding 'dangling pointers' and other classic memory failures.\n\nWe will also explore the 'Slices' concept, which allows referencing a contiguous part of a collection without copying data. We will see how smart use of borrowing and slices can drastically optimize memory and CPU usage in massive data processing applications. By the end of this module, you will be able to write idiomatic and efficient Rust code.",
        "type": "text"
      },
      {
        "title": "Enums y Pattern Matching",
        "content": "Los Enums y el Pattern Matching en Rust son mucho más que simples constantes. Veremos cómo los enums de Rust pueden contener datos asociados, convirtiéndolos en tipos de datos algebraicos potentes. Estudiaremos el enum Option, que elimina la necesidad de valores nulos, y el enum Result, que estandariza el manejo de errores en todo el ecosistema de Rust.\n\nEl 'Pattern Matching' mediante la palabra clave match nos obliga a manejar todos los casos posibles de forma exhaustiva. Esto previene errores lógicos donde se olvida tratar un estado particular de la aplicación. Aprenderemos a utilizar 'Destructuring' para extraer datos de enums y estructuras de forma limpia y segura, mejorando la legibilidad del código de control de flujo.\n\nAdemás, introduciremos el uso de 'if let' y 'while let' para casos donde solo nos interesa un patrón específico, reduciendo la verbosidad sin sacrificar la seguridad. El dominio de estas estructuras es lo que da a Rust su expresividad característica, permitiendo modelar dominios de negocio complejos de forma precisa y elegante.",
        "contentEn": "Enums and Pattern Matching in Rust are much more than just simple constants. We will see how Rust enums can contain associated data, turning them into powerful algebraic data types. We will study the Option enum, which eliminates the need for null values, and the Result enum, which standardizes error handling throughout the Rust ecosystem.\n\nPattern Matching using the match keyword forces us to handle all possible cases exhaustively. This prevents logical errors where a particular application state is forgotten. We will learn to use 'Destructuring' to extract data from enums and structs cleanly and safely, improving the readability of control flow code.\n\nAdditionally, we will introduce the use of 'if let' and 'while let' for cases where we are only interested in a specific pattern, reducing verbosity without sacrificing safety. Mastering these structures is what gives Rust its characteristic expressiveness, allowing for precise and elegant modeling of complex business domains.",
        "type": "text"
      },
      {
        "title": "Error Handling",
        "content": "El manejo de errores en Rust es una de sus características más elegantes y distintivas. A diferencia de las excepciones, Rust trata los errores como valores de primera clase que deben ser gestionados explícitamente. Aprenderemos a distinguir entre errores recuperables (usando Result) y errores irrecuperables (usando el macro panic!), entendiendo cuándo es apropiado cada enfoque.\n\nProfundizaremos en el operador '?' para la propagación de errores, una herramienta que permite escribir código asíncrono y complejo con una sintaxis limpia y lineal. Veremos cómo convertir entre diferentes tipos de error utilizando el trait From, facilitando la creación de flujos de ejecución que pueden fallar de múltiples maneras de forma coherente.\n\nTambién abordaremos la creación de tipos de error personalizados para nuestras bibliotecas y aplicaciones. Estudiaremos el uso de crates populares como 'thiserror' y 'anyhow' para simplificar la definición y el manejo de errores en proyectos grandes. Al finalizar este módulo, tus aplicaciones serán capaces de fallar de forma controlada y proporcionar diagnósticos claros al usuario.",
        "contentEn": "Error handling in Rust is one of its most elegant and distinctive features. Unlike exceptions, Rust treats errors as first-class values that must be explicitly managed. We will learn to distinguish between recoverable errors (using Result) and unrecoverable errors (using the panic! macro), understanding when each approach is appropriate.\n\nWe will delve into the '?' operator for error propagation, a tool that allows writing complex and asynchronous code with clean, linear syntax. We will see how to convert between different error types using the From trait, facilitating the creation of execution flows that can fail in multiple ways coherently.\n\nWe will also address creating custom error types for our libraries and applications. We will study the use of popular crates like 'thiserror' and 'anyhow' to simplify error definition and handling in large projects. By the end of this module, your applications will be able to fail in a controlled manner and provide clear diagnostics to the user.",
        "type": "text"
      },
      {
        "title": "Generics y Traits",
        "content": "Los Generics y los Traits permiten escribir código altamente reutilizable, polimórfico y eficiente. Los Traits en Rust definen el comportamiento que un tipo puede compartir con otros, similar a las interfaces pero con la capacidad de incluir implementaciones por defecto. Aprenderemos a utilizar 'Trait Bounds' para restringir los tipos genéricos a aquellos que cumplen ciertas condiciones.\n\nEstudiaremos traits fundamentales de la biblioteca estándar como Display, Debug, Clone y Copy, entendiendo cómo personalizarlos para nuestros propios tipos de datos. Veremos el concepto de 'Derive' para generar automáticamente implementaciones comunes, lo que acelera el desarrollo sin comprometer la flexibilidad del sistema de tipos.\n\nFinalmente, analizaremos la diferencia entre 'Static Dispatch' y 'Dynamic Dispatch' (usando trait objects). Entenderemos el impacto en el rendimiento de cada enfoque y cuándo es preferible utilizar uno sobre el otro. Este conocimiento avanzado es esencial para diseñar bibliotecas y frameworks en Rust que sean a la vez potentes y fáciles de usar.",
        "contentEn": "Generics and Traits allow for writing highly reusable, polymorphic, and efficient code. Traits in Rust define behavior that a type can share with others, similar to interfaces but with the ability to include default implementations. We will learn to use 'Trait Bounds' to restrict generic types to those that meet certain conditions.\n\nWe will study fundamental traits from the standard library like Display, Debug, Clone, and Copy, understanding how to customize them for our own data types. We will see the 'Derive' concept to automatically generate common implementations, which speeds up development without compromising type system flexibility.\n\nFinally, we will analyze the difference between 'Static Dispatch' and 'Dynamic Dispatch' (using trait objects). We will understand the performance impact of each approach and when it is preferable to use one over the other. This advanced knowledge is essential for designing Rust libraries and frameworks that are both powerful and easy to use.",
        "type": "text"
      },
      {
        "title": "Concurrencia Segura",
        "content": "La concurrencia en Rust se conoce como 'Fearless Concurrency' (concurrencia sin miedo). Gracias a los sistemas de Ownership y los traits especiales Send y Sync, el compilador garantiza la ausencia de condiciones de carrera en tiempo de desarrollo. Aprenderemos a crear y gestionar hilos (threads) de forma segura utilizando la biblioteca estándar.\n\nExploraremos el modelo de paso de mensajes mediante 'Channels' (mpsc), que permite la comunicación entre hilos sin compartir memoria directamente. También estudiaremos el estado compartido protegido mediante 'Mutex' y 'Arc' (Atomic Reference Counting) para casos donde el acceso concurrente a los mismos datos es indispensable para el rendimiento.\n\nAbordaremos la programación asíncrona moderna con async/await. Veremos cómo funcionan los 'Futures' y cómo utilizar ejecutores como Tokio para construir servidores de red altamente concurrentes y eficientes. Al finalizar este módulo, serás capaz de aprovechar al máximo los procesadores multinúcleo modernos sin los riesgos de seguridad tradicionales.",
        "contentEn": "Concurrency in Rust is known as 'Fearless Concurrency'. Thanks to Ownership and special traits like Send and Sync, the compiler guarantees the absence of race conditions at development time. We will learn to create and manage threads safely using the standard library.\n\nWe will explore the message-passing model using 'Channels' (mpsc), which allows communication between threads without directly sharing memory. We will also study shared state protected by 'Mutex' and 'Arc' (Atomic Reference Counting) for cases where concurrent access to the same data is indispensable for performance.\n\nWe will address modern asynchronous programming with async/await. We will see how 'Futures' work and how to use executors like Tokio to build highly concurrent and efficient network servers. By the end of this module, you will be able to take full advantage of modern multi-core processors without traditional security risks.",
        "type": "text"
      },
      {
        "title": "Macros y Metaprogramación",
        "content": "Las Macros en Rust permiten la metaprogramación, es decir, escribir código que genera otro código en tiempo de compilación. Veremos primero las macros declarativas con macro_rules!, ideales para crear pequeños lenguajes específicos de dominio (DSLs) o evitar la repetición de patrones de código comunes de forma sencilla.\n\nProfundizaremos en las macros de procedimiento (Procedural Macros), que actúan como funciones sobre el flujo de tokens del compilador. Estas se dividen en macros de derivación, atributos y funciones. Son herramientas extremadamente potentes que permiten, por ejemplo, automatizar la serialización de datos o crear sistemas de ruteo web altamente optimizados.\n\nTambién analizaremos los riesgos y mejores prácticas en el uso de macros. Veremos cómo depurar macros utilizando herramientas del compilador y cómo documentarlas correctamente. Aunque las macros deben usarse con moderación, su dominio es lo que permite a los desarrolladores senior de Rust crear abstracciones de 'coste cero' que no penalizan el rendimiento final.",
        "contentEn": "Macros in Rust allow for metaprogramming—writing code that generates other code at compile time. We will first look at declarative macros with macro_rules!, ideal for creating small domain-specific languages (DSLs) or avoiding the repetition of common code patterns simply.\n\nWe will delve into Procedural Macros, which act as functions over the compiler's token stream. These are divided into derive, attribute, and function macros. They are extremely powerful tools that allow, for example, automating data serialization or creating highly optimized web routing systems.\n\nWe will also analyze risks and best practices in macro usage. We will see how to debug macros using compiler tools and how to document them correctly. Although macros should be used sparingly, their mastery is what allows senior Rust developers to create 'zero-cost' abstractions that do not penalize final performance.",
        "type": "text"
      },
      {
        "title": "Desarrollo de CLI en Rust",
        "content": "El curso culmina con el desarrollo de una herramienta de línea de comandos (CLI) profesional de alto rendimiento. Aplicaremos todos los conocimientos adquiridos: gestión eficiente de memoria, concurrencia para procesamiento en paralelo y un manejo de errores impecable. Rust es el lenguaje de referencia para herramientas de infraestructura modernas como Docker o Terraform.\n\nUtilizaremos bibliotecas estándar de la comunidad como 'Clap' para el parseo de argumentos y 'Serde' para la gestión de archivos de configuración en JSON o YAML. El proyecto se enfocará en el rendimiento, realizando operaciones de entrada/salida no bloqueantes y optimizando el uso de la CPU para tareas intensivas de procesamiento de datos.\n\nFinalmente, aprenderemos sobre el proceso de publicación y distribución de binarios de Rust. Veremos cómo compilar para diferentes plataformas (cross-compilation) y cómo publicar nuestras bibliotecas en crates.io. Este proyecto final demostrará tu capacidad para construir software de sistemas robusto, rápido y listo para ser utilizado en entornos de producción críticos.",
        "contentEn": "The course culminates with the development of a high-performance professional command-line tool (CLI). We will apply all the acquired knowledge: efficient memory management, concurrency for parallel processing, and impeccable error handling. Rust is the reference language for modern infrastructure tools like Docker or Terraform.\n\nWe will use standard community libraries like 'Clap' for argument parsing and 'Serde' for managing configuration files in JSON or YAML. The project will focus on performance, performing non-blocking I/O operations and optimizing CPU usage for data-intensive tasks.\n\nFinally, we will learn about the process of publishing and distributing Rust binaries. We will see how to compile for different platforms (cross-compilation) and how to publish our libraries on crates.io. This final project will demonstrate your ability to build robust, fast systems software ready for use in critical production environments.",
        "type": "text"
      }
    ]
  },
  {
    "translationKey": "SPRING",
    "category": "Programming",
    "title": "Spring Boot 3",
    "titleEn": "Spring Boot 3",
    "description": "Desarrolla aplicaciones empresariales robustas con el ecosistema Java.",
    "descriptionEn": "Develop robust enterprise applications with the Java ecosystem.",
    "coverImage": "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?q=80&w=2069&auto=format&fit=crop",
    "modules": [
      {
        "title": "Fundamentos de Spring Framework",
        "content": "Fundamentos de Spring Framework",
        "contentEn": "Spring Framework Fundamentals",
        "type": "text"
      },
      {
        "title": "Inyección de Dependencias",
        "content": "Inyección de Dependencias",
        "contentEn": "Dependency Injection",
        "type": "text"
      },
      {
        "title": "Spring Data JPA",
        "content": "Spring Data JPA",
        "contentEn": "Spring Data JPA",
        "type": "text"
      },
      {
        "title": "REST Controllers",
        "content": "REST Controllers",
        "contentEn": "REST Controllers",
        "type": "text"
      },
      {
        "title": "Spring Security",
        "content": "Spring Security",
        "contentEn": "Spring Security",
        "type": "text"
      },
      {
        "title": "Testing con JUnit 5",
        "content": "Testing con JUnit 5",
        "contentEn": "Testing with JUnit 5",
        "type": "text"
      },
      {
        "title": "Microservicios con Spring Cloud",
        "content": "Microservicios con Spring Cloud",
        "contentEn": "Microservices with Spring Cloud",
        "type": "text"
      },
      {
        "title": "Dockerización de Spring Apps",
        "content": "Dockerización de Spring Apps",
        "contentEn": "Dockerizing Spring Apps",
        "type": "text"
      }
    ]
  },
  {
    "translationKey": "LARAVEL",
    "category": "Web",
    "title": "Laravel 10 Pro",
    "titleEn": "Laravel 10 Pro",
    "description": "Crea aplicaciones web elegantes y potentes con el framework PHP.",
    "descriptionEn": "Build elegant and powerful web applications with the PHP framework.",
    "coverImage": "https://images.unsplash.com/photo-1547658719-da2b51169166?q=80&w=2064&auto=format&fit=crop",
    "modules": [
      {
        "title": "Instalación y Estructura",
        "content": "Instalación y Estructura",
        "contentEn": "Installation and Structure",
        "type": "text"
      },
      {
        "title": "Eloquent ORM",
        "content": "Eloquent ORM",
        "contentEn": "Eloquent ORM",
        "type": "text"
      },
      {
        "title": "Routing y Middlewares",
        "content": "Routing y Middlewares",
        "contentEn": "Routing and Middleware",
        "type": "text"
      },
      {
        "title": "Blade Templating",
        "content": "Blade Templating",
        "contentEn": "Blade Templating",
        "type": "text"
      },
      {
        "title": "Validación y Autenticación",
        "content": "Validación y Autenticación",
        "contentEn": "Validation and Authentication",
        "type": "text"
      },
      {
        "title": "APIs con Laravel",
        "content": "APIs con Laravel",
        "contentEn": "APIs with Laravel",
        "type": "text"
      },
      {
        "title": "Jobs y Queues",
        "content": "Jobs y Queues",
        "contentEn": "Jobs and Queues",
        "type": "text"
      },
      {
        "title": "TALL Stack Intro",
        "content": "TALL Stack Intro",
        "contentEn": "TALL Stack Intro",
        "type": "text"
      }
    ]
  },
  {
    "translationKey": "DJANGO",
    "category": "Web",
    "title": "Django para Web",
    "titleEn": "Django for Web",
    "description": "Desarrollo rápido y seguro de aplicaciones web con Python.",
    "descriptionEn": "Rapid and secure development of web applications with Python.",
    "coverImage": "https://images.unsplash.com/photo-1547658719-da2b51169166?q=80&w=2064&auto=format&fit=crop",
    "modules": [
      {
        "title": "MTV Architecture",
        "content": "MTV Architecture",
        "contentEn": "MTV Architecture",
        "type": "text"
      },
      {
        "title": "Django ORM y Modelos",
        "content": "Django ORM y Modelos",
        "contentEn": "Django ORM and Models",
        "type": "text"
      },
      {
        "title": "Vistas y URLconf",
        "content": "Vistas y URLconf",
        "contentEn": "Views and URLconf",
        "type": "text"
      },
      {
        "title": "Django Templates",
        "content": "Django Templates",
        "contentEn": "Django Templates",
        "type": "text"
      },
      {
        "title": "Formularios y Validación",
        "content": "Formularios y Validación",
        "contentEn": "Forms and Validation",
        "type": "text"
      },
      {
        "title": "Django Admin",
        "content": "Django Admin",
        "contentEn": "Django Admin",
        "type": "text"
      },
      {
        "title": "Django Rest Framework",
        "content": "Django Rest Framework",
        "contentEn": "Django Rest Framework",
        "type": "text"
      },
      {
        "title": "Seguridad y Despliegue",
        "content": "Seguridad y Despliegue",
        "contentEn": "Security and Deployment",
        "type": "text"
      }
    ]
  },
  {
    "translationKey": "TS_DEEP",
    "category": "Programming",
    "title": "TypeScript a Fondo",
    "titleEn": "Deep TypeScript",
    "description": "Domina el sistema de tipos de TS para crear código robusto y mantenible.",
    "descriptionEn": "Master the TS type system to create robust and maintainable code.",
    "coverImage": "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?q=80&w=2069&auto=format&fit=crop",
    "modules": [
      {
        "title": "Tipado Básico y Configuración",
        "content": "Tipado Básico y Configuración",
        "contentEn": "Basic Typing and Config",
        "type": "text"
      },
      {
        "title": "Interfaces y Tipos Personalizados",
        "content": "Interfaces y Tipos Personalizados",
        "contentEn": "Interfaces and Custom Types",
        "type": "text"
      },
      {
        "title": "Generics en Profundidad",
        "content": "Generics en Profundidad",
        "contentEn": "Generics in Depth",
        "type": "text"
      },
      {
        "title": "Utility Types",
        "content": "Utility Types",
        "contentEn": "Utility Types",
        "type": "text"
      },
      {
        "title": "Decoradores y Metadatos",
        "content": "Decoradores y Metadatos",
        "contentEn": "Decorators and Metadata",
        "type": "text"
      },
      {
        "title": "TS en el Backend (Node)",
        "content": "TS en el Backend (Node)",
        "contentEn": "TS in the Backend (Node)",
        "type": "text"
      },
      {
        "title": "Configuración de Monorepos",
        "content": "Configuración de Monorepos",
        "contentEn": "Monorepo Configuration",
        "type": "text"
      },
      {
        "title": "Migración de JS a TS",
        "content": "Migración de JS a TS",
        "contentEn": "Migrating JS to TS",
        "type": "text"
      }
    ]
  },
  {
    "translationKey": "AWS",
    "category": "Cloud",
    "title": "Cloud con AWS",
    "titleEn": "Cloud with AWS",
    "description": "Despliega y gestiona infraestructuras en la nube líder del mercado.",
    "descriptionEn": "Deploy and manage infrastructures on the market-leading cloud.",
    "coverImage": "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072&auto=format&fit=crop",
    "modules": [
      {
        "title": "Fundamentos de Cloud Computing",
        "content": "Fundamentos de Cloud Computing",
        "contentEn": "Cloud Computing Fundamentals",
        "type": "text"
      },
      {
        "title": "EC2 y Computación",
        "content": "EC2 y Computación",
        "contentEn": "EC2 and Computing",
        "type": "text"
      },
      {
        "title": "S3 y Almacenamiento",
        "content": "S3 y Almacenamiento",
        "contentEn": "S3 and Storage",
        "type": "text"
      },
      {
        "title": "RDS y Bases de Datos",
        "content": "RDS y Bases de Datos",
        "contentEn": "RDS and Databases",
        "type": "text"
      },
      {
        "title": "Lambda y Serverless",
        "content": "Lambda y Serverless",
        "contentEn": "Lambda and Serverless",
        "type": "text"
      },
      {
        "title": "VPC y Redes",
        "content": "VPC y Redes",
        "contentEn": "VPC and Networking",
        "type": "text"
      },
      {
        "title": "IAM y Seguridad",
        "content": "IAM y Seguridad",
        "contentEn": "IAM and Security",
        "type": "text"
      },
      {
        "title": "CloudFormation e IaC",
        "content": "CloudFormation e IaC",
        "contentEn": "CloudFormation and IaC",
        "type": "text"
      }
    ]
  },
  {
    "translationKey": "TERRAFORM",
    "category": "DevOps",
    "title": "Infraestructura como Código",
    "titleEn": "Infrastructure as Code",
    "description": "Automatiza tu nube con Terraform y prácticas de DevOps.",
    "descriptionEn": "Automate your cloud with Terraform and DevOps practices.",
    "coverImage": "https://images.unsplash.com/photo-1667372333374-0d449bf3b283?q=80&w=2070&auto=format&fit=crop",
    "modules": [
      {
        "title": "Introducción a IaC",
        "content": "Introducción a IaC",
        "contentEn": "Introduction to IaC",
        "type": "text"
      },
      {
        "title": "HCL Syntax",
        "content": "HCL Syntax",
        "contentEn": "HCL Syntax",
        "type": "text"
      },
      {
        "title": "Providers y Resources",
        "content": "Providers y Resources",
        "contentEn": "Providers and Resources",
        "type": "text"
      },
      {
        "title": "State Management",
        "content": "State Management",
        "contentEn": "State Management",
        "type": "text"
      },
      {
        "title": "Modules y Reutilización",
        "content": "Modules y Reutilización",
        "contentEn": "Modules and Reusability",
        "type": "text"
      },
      {
        "title": "Terraform Cloud",
        "content": "Terraform Cloud",
        "contentEn": "Terraform Cloud",
        "type": "text"
      },
      {
        "title": "Workflows de CI/CD",
        "content": "Workflows de CI/CD",
        "contentEn": "CI/CD Workflows",
        "type": "text"
      },
      {
        "title": "Proyecto: Infraestructura Multi-AZ",
        "content": "Proyecto: Infraestructura Multi-AZ",
        "contentEn": "Project: Multi-AZ Infrastructure",
        "type": "text"
      }
    ]
  },
  {
    "translationKey": "LINUX",
    "category": "Programming",
    "title": "Linux para Servidores",
    "titleEn": "Linux for Servers",
    "description": "Domina la terminal y la administración de sistemas Linux.",
    "descriptionEn": "Master the terminal and Linux system administration.",
    "coverImage": "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?q=80&w=2069&auto=format&fit=crop",
    "modules": [
      {
        "title": "Distribuciones y Kernel",
        "content": "Distribuciones y Kernel",
        "contentEn": "Distributions and Kernel",
        "type": "text"
      },
      {
        "title": "Gestión de Archivos y Permisos",
        "content": "Gestión de Archivos y Permisos",
        "contentEn": "File Management and Permissions",
        "type": "text"
      },
      {
        "title": "Bash Scripting",
        "content": "Bash Scripting",
        "contentEn": "Bash Scripting",
        "type": "text"
      },
      {
        "title": "Gestión de Usuarios y Grupos",
        "content": "Gestión de Usuarios y Grupos",
        "contentEn": "User and Group Management",
        "type": "text"
      },
      {
        "title": "Networking en Linux",
        "content": "Networking en Linux",
        "contentEn": "Linux Networking",
        "type": "text"
      },
      {
        "title": "Administración de Servicios",
        "content": "Administración de Servicios",
        "contentEn": "Service Administration",
        "type": "text"
      },
      {
        "title": "Seguridad y SSH",
        "content": "Seguridad y SSH",
        "contentEn": "Security and SSH",
        "type": "text"
      },
      {
        "title": "Monitoreo de Sistema",
        "content": "Monitoreo de Sistema",
        "contentEn": "System Monitoring",
        "type": "text"
      }
    ]
  },
  {
    "translationKey": "DEVOPS",
    "category": "DevOps",
    "title": "Cultura DevOps",
    "titleEn": "DevOps Culture",
    "description": "Integra CI/CD, Docker y Kubernetes en tu flujo de trabajo.",
    "descriptionEn": "Integrate CI/CD, Docker and Kubernetes into your workflow.",
    "coverImage": "https://images.unsplash.com/photo-1667372333374-0d449bf3b283?q=80&w=2070&auto=format&fit=crop",
    "modules": [
      {
        "title": "Principios de DevOps",
        "content": "Principios de DevOps",
        "contentEn": "DevOps Principles",
        "type": "text"
      },
      {
        "title": "Control de Versiones Avanzado",
        "content": "Control de Versiones Avanzado",
        "contentEn": "Advanced Version Control",
        "type": "text"
      },
      {
        "title": "Contenedores con Docker",
        "content": "Contenedores con Docker",
        "contentEn": "Containers with Docker",
        "type": "text"
      },
      {
        "title": "Orquestación con Kubernetes",
        "content": "Orquestación con Kubernetes",
        "contentEn": "Orchestration with Kubernetes",
        "type": "text"
      },
      {
        "title": "Pipelines de CI/CD",
        "content": "Pipelines de CI/CD",
        "contentEn": "CI/CD Pipelines",
        "type": "text"
      },
      {
        "title": "Infrastructure as Code",
        "content": "Infrastructure as Code",
        "contentEn": "Infrastructure as Code",
        "type": "text"
      },
      {
        "title": "Site Reliability Engineering",
        "content": "Site Reliability Engineering",
        "contentEn": "Site Reliability Engineering",
        "type": "text"
      },
      {
        "title": "Seguridad (DevSecOps)",
        "content": "Seguridad (DevSecOps)",
        "contentEn": "Security (DevSecOps)",
        "type": "text"
      }
    ]
  },
  {
    "translationKey": "TENSORFLOW",
    "category": "AI",
    "title": "Deep Learning con TensorFlow",
    "titleEn": "Deep Learning with TensorFlow",
    "description": "Crea redes neuronales profundas para visión artificial y más.",
    "descriptionEn": "Build deep neural networks for computer vision and more.",
    "coverImage": "https://images.unsplash.com/photo-1677442136019-21780ecad995?q=80&w=2070&auto=format&fit=crop",
    "modules": [
      {
        "title": "Tensores y Operaciones",
        "content": "Tensores y Operaciones",
        "contentEn": "Tensors and Operations",
        "type": "text"
      },
      {
        "title": "Redes Neuronales Básicas",
        "content": "Redes Neuronales Básicas",
        "contentEn": "Basic Neural Networks",
        "type": "text"
      },
      {
        "title": "Computer Vision (CNNs)",
        "content": "Computer Vision (CNNs)",
        "contentEn": "Computer Vision (CNNs)",
        "type": "text"
      },
      {
        "title": "NLP con RNNs y LSTMs",
        "content": "NLP con RNNs y LSTMs",
        "contentEn": "NLP with RNNs and LSTMs",
        "type": "text"
      },
      {
        "title": "Transfer Learning",
        "content": "Transfer Learning",
        "contentEn": "Transfer Learning",
        "type": "text"
      },
      {
        "title": "TensorFlow Extended (TFX)",
        "content": "TensorFlow Extended (TFX)",
        "contentEn": "TensorFlow Extended (TFX)",
        "type": "text"
      },
      {
        "title": "Optimización de Modelos",
        "content": "Optimización de Modelos",
        "contentEn": "Model Optimization",
        "type": "text"
      },
      {
        "title": "Despliegue con TensorFlow Serving",
        "content": "Despliegue con TensorFlow Serving",
        "contentEn": "Deployment with TensorFlow Serving",
        "type": "text"
      }
    ]
  },
  {
    "translationKey": "PYTORCH",
    "category": "AI",
    "title": "IA con PyTorch",
    "titleEn": "AI with PyTorch",
    "description": "Investigación y desarrollo de modelos de inteligencia artificial.",
    "descriptionEn": "Research and development of artificial intelligence models.",
    "coverImage": "https://images.unsplash.com/photo-1677442136019-21780ecad995?q=80&w=2070&auto=format&fit=crop",
    "modules": [
      {
        "title": "Tensores en PyTorch",
        "content": "Tensores en PyTorch",
        "contentEn": "Tensors in PyTorch",
        "type": "text"
      },
      {
        "title": "Autograd y Backpropagation",
        "content": "Autograd y Backpropagation",
        "contentEn": "Autograd and Backpropagation",
        "type": "text"
      },
      {
        "title": "Arquitecturas con nn.Module",
        "content": "Arquitecturas con nn.Module",
        "contentEn": "Architectures with nn.Module",
        "type": "text"
      },
      {
        "title": "Datasets y DataLoaders",
        "content": "Datasets y DataLoaders",
        "contentEn": "Datasets and DataLoaders",
        "type": "text"
      },
      {
        "title": "Redes Convolucionales",
        "content": "Redes Convolucionales",
        "contentEn": "Convolutional Networks",
        "type": "text"
      },
      {
        "title": "Transformers y Atención",
        "content": "Transformers y Atención",
        "contentEn": "Transformers and Attention",
        "type": "text"
      },
      {
        "title": "PyTorch Lightning",
        "content": "PyTorch Lightning",
        "contentEn": "PyTorch Lightning",
        "type": "text"
      },
      {
        "title": "Producción de Modelos AI",
        "content": "Producción de Modelos AI",
        "contentEn": "AI Model Production",
        "type": "text"
      }
    ]
  },
  {
    "translationKey": "SPARK",
    "category": "Data Science",
    "title": "Big Data con Apache Spark",
    "titleEn": "Big Data with Apache Spark",
    "description": "Procesamiento de datos a gran escala con Python y Scala.",
    "descriptionEn": "Large-scale data processing with Python and Scala.",
    "coverImage": "https://images.unsplash.com/photo-1551288049-bbda38a5f85d?q=80&w=2070&auto=format&fit=crop",
    "modules": [
      {
        "title": "Ecosistema Big Data",
        "content": "Ecosistema Big Data",
        "contentEn": "Big Data Ecosystem",
        "type": "text"
      },
      {
        "title": "Arquitectura de Spark",
        "content": "Arquitectura de Spark",
        "contentEn": "Spark Architecture",
        "type": "text"
      },
      {
        "title": "Spark SQL y DataFrames",
        "content": "Spark SQL y DataFrames",
        "contentEn": "Spark SQL and DataFrames",
        "type": "text"
      },
      {
        "title": "Procesamiento en Tiempo Real",
        "content": "Procesamiento en Tiempo Real",
        "contentEn": "Real-time Processing",
        "type": "text"
      },
      {
        "title": "Spark MLlib (Machine Learning)",
        "content": "Spark MLlib (Machine Learning)",
        "contentEn": "Spark MLlib (Machine Learning)",
        "type": "text"
      },
      {
        "title": "Optimización de Jobs",
        "content": "Optimización de Jobs",
        "contentEn": "Job Optimization",
        "type": "text"
      },
      {
        "title": "Spark en la Nube",
        "content": "Spark en la Nube",
        "contentEn": "Spark in the Cloud",
        "type": "text"
      },
      {
        "title": "Proyecto de Análisis Masivo",
        "content": "Proyecto de Análisis Masivo",
        "contentEn": "Massive Analysis Project",
        "type": "text"
      }
    ]
  },
  {
    "translationKey": "MONGODB",
    "category": "Database",
    "title": "MongoDB NoSQL",
    "titleEn": "MongoDB NoSQL",
    "description": "Domina las bases de datos orientadas a documentos.",
    "descriptionEn": "Master document-oriented databases.",
    "coverImage": "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?q=80&w=2042&auto=format&fit=crop",
    "modules": [
      {
        "title": "Fundamentos de NoSQL",
        "content": "Fundamentos de NoSQL",
        "contentEn": "NoSQL Fundamentals",
        "type": "text"
      },
      {
        "title": "CRUD Operations",
        "content": "CRUD Operations",
        "contentEn": "CRUD Operations",
        "type": "text"
      },
      {
        "title": "Aggregation Framework",
        "content": "Aggregation Framework",
        "contentEn": "Aggregation Framework",
        "type": "text"
      },
      {
        "title": "Modelado de Datos NoSQL",
        "content": "Modelado de Datos NoSQL",
        "contentEn": "NoSQL Data Modeling",
        "type": "text"
      },
      {
        "title": "Índices y Performance",
        "content": "Índices y Performance",
        "contentEn": "Indexes and Performance",
        "type": "text"
      },
      {
        "title": "Replicación y Sharding",
        "content": "Replicación y Sharding",
        "contentEn": "Replication and Sharding",
        "type": "text"
      },
      {
        "title": "Seguridad en MongoDB",
        "content": "Seguridad en MongoDB",
        "contentEn": "MongoDB Security",
        "type": "text"
      },
      {
        "title": "MongoDB Atlas",
        "content": "MongoDB Atlas",
        "contentEn": "MongoDB Atlas",
        "type": "text"
      }
    ]
  },
  {
    "translationKey": "NLP",
    "category": "AI",
    "title": "Procesamiento de Lenguaje Natural",
    "titleEn": "Natural Language Processing",
    "description": "Aprende a analizar y generar texto con modelos de IA.",
    "descriptionEn": "Learn to analyze and generate text with AI models.",
    "coverImage": "https://images.unsplash.com/photo-1677442136019-21780ecad995?q=80&w=2070&auto=format&fit=crop",
    "modules": [
      {
        "title": "Preprocesamiento de Texto",
        "content": "Preprocesamiento de Texto",
        "contentEn": "Text Preprocessing",
        "type": "text"
      },
      {
        "title": "Word Embeddings",
        "content": "Word Embeddings",
        "contentEn": "Word Embeddings",
        "type": "text"
      },
      {
        "title": "Análisis de Sentimiento",
        "content": "Análisis de Sentimiento",
        "contentEn": "Sentiment Analysis",
        "type": "text"
      },
      {
        "title": "Sequence to Sequence",
        "content": "Sequence to Sequence",
        "contentEn": "Sequence to Sequence",
        "type": "text"
      },
      {
        "title": "Transformers (BERT/GPT)",
        "content": "Transformers (BERT/GPT)",
        "contentEn": "Transformers (BERT/GPT)",
        "type": "text"
      },
      {
        "title": "Hugging Face Ecosystem",
        "content": "Hugging Face Ecosystem",
        "contentEn": "Hugging Face Ecosystem",
        "type": "text"
      },
      {
        "title": "Fine-tuning de Modelos",
        "content": "Fine-tuning de Modelos",
        "contentEn": "Model Fine-tuning",
        "type": "text"
      },
      {
        "title": "Chatbots Avanzados",
        "content": "Chatbots Avanzados",
        "contentEn": "Advanced Chatbots",
        "type": "text"
      }
    ]
  },
  {
    "translationKey": "GRAPHQL",
    "category": "Web",
    "title": "API con GraphQL",
    "titleEn": "API with GraphQL",
    "description": "Optimiza tus consultas al backend con el lenguaje de Facebook.",
    "descriptionEn": "Optimize your backend queries with Facebook's language.",
    "coverImage": "https://images.unsplash.com/photo-1547658719-da2b51169166?q=80&w=2064&auto=format&fit=crop",
    "modules": [
      {
        "title": "Principios de GraphQL",
        "content": "Principios de GraphQL",
        "contentEn": "GraphQL Principles",
        "type": "text"
      },
      {
        "title": "Schemas y Tipos",
        "content": "Schemas y Tipos",
        "contentEn": "Schemas and Types",
        "type": "text"
      },
      {
        "title": "Queries y Mutations",
        "content": "Queries y Mutations",
        "contentEn": "Queries and Mutations",
        "type": "text"
      },
      {
        "title": "Resolvers Avanzados",
        "content": "Resolvers Avanzados",
        "contentEn": "Advanced Resolvers",
        "type": "text"
      },
      {
        "title": "Integración con Bases de Datos",
        "content": "Integración con Bases de Datos",
        "contentEn": "Database Integration",
        "type": "text"
      },
      {
        "title": "Seguridad y Rate Limiting",
        "content": "Seguridad y Rate Limiting",
        "contentEn": "Security and Rate Limiting",
        "type": "text"
      },
      {
        "title": "Apollo Federation",
        "content": "Apollo Federation",
        "contentEn": "Apollo Federation",
        "type": "text"
      },
      {
        "title": "Caching en el Cliente",
        "content": "Caching en el Cliente",
        "contentEn": "Client-side Caching",
        "type": "text"
      }
    ]
  }
];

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
  console.log(`[Seed]: ${topicsToInsert.length} debates insertados en el foro.`);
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
  console.log(`[Seed]: ${coursesToInsert.length} cursos insertados en el catálogo.`);
};

module.exports = { checkAndSeed, runSeed };
