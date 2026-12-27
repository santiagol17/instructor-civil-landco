// Carrera: Idiomas y cultura — profesora de alemán y español que quiere trabajar en Alemania.
// La página usa estos datos en lugar de los de ingeniería civil cuando el perfil tiene la carrera "idiomas".
(function () {
  const L = (n, tasks) => ({n, tasks: tasks.map(([id, t, d, e, c, key]) => ({id, t, d, e, c, key: !!key}))});

  const PERFIL = 'Candidata: profesora colombiana de idiomas (licenciatura en Idiomas y cultura), docente de alemán, con alemán C1.2 y TestDaF con TDN 4. Habla español como lengua materna. Quiere trabajar en Alemania enseñando alemán (DaF/DaZ) y español (ELE y español como lengua de herencia) a hablantes nativos de alemán y a migrantes, sobre todo colombianos e hispanohablantes, en universidades, colegios, academias, Volkshochschulen, cursos de integración u online. No busca prácticas: busca dominar programas digitales para enseñar, crear cursos prácticos propios y prepararse para los procesos de selección y entrevistas en Alemania.';
  const PERFIL_CORTO = 'Alumna: profesora colombiana de alemán y español, alemán C1.2 (TestDaF TDN 4). Meta: enseñar alemán y español en Alemania (universidad, colegios, academias, cursos de integración u online), a nativos y a migrantes colombianos. Quiere desarrollar habilidades con programas para enseñar, crear cursos prácticos y prepararse para entrevistas en Alemania. Explica en español claro y cercano; los ejemplos de clase pueden ir en alemán o en español según el curso.';
  const CONV = 'Convenciones del curso: los materiales y objetivos siguen el MCER (GER en alemán) con niveles A1 a C2; las consignas para alumnos van en alemán o en español sencillo según el nivel del grupo; las entregas pueden ser capturas, enlaces (Canva, Genially, Google Sites, Moodle) o PDF; en los planes de clase se indican nivel, duración, objetivo, fases, materiales y forma social (Sozialform). Califica solo con los criterios escritos del trabajo.';

  const GOALS = [
    {k:'apps', t:'Postulaciones enviadas', def:15, unit:''},
    {k:'calls', t:'Entrevistas conseguidas', def:3, unit:''},
    {k:'entrevista', t:'Entrevista en alemán (promedio últimas 5)', def:8, unit:'/10', score:true},
    {k:'tecnica', t:'Preguntas de didáctica (promedio últimas 5)', def:8, unit:'/10', score:true},
    {k:'ingles', t:'Alemán profesional (promedio últimas 5)', def:8.5, unit:'/10', score:true},
    {k:'Canva', t:'Horas de Canva y diseño', def:15, unit:' h'},
    {k:'Genially / H5P', t:'Horas de Genially o H5P', def:15, unit:' h'},
    {k:'Video (OBS / CapCut)', t:'Horas de video para clase', def:10, unit:' h'},
    {k:'Alemán', t:'Horas de alemán', def:40, unit:' h'},
    {k:'Didáctica', t:'Horas de didáctica y planes de clase', def:20, unit:' h'},
    {k:'IA', t:'Horas de herramientas de IA', def:15, unit:' h'}
  ];
  const SKILLS = ['Canva', 'Genially / H5P', 'Video (OBS / CapCut)', 'Alemán', 'Didáctica', 'IA'];

  const MODES = {
    entrevista: {tag:'Vorstellungsgespräch', bank:[
      'Erzählen Sie uns bitte etwas über sich.',
      'Warum möchten Sie in Deutschland unterrichten?',
      'Wie gestalten Sie eine Unterrichtsstunde für eine sehr heterogene Gruppe?',
      'Wie gehen Sie mit Lernenden um, die fast kein Deutsch sprechen?',
      'Welche digitalen Medien setzen Sie im Unterricht ein, und wozu?',
      'Wie korrigieren Sie Fehler, ohne die Lernenden zu demotivieren?',
      'Wie motivieren Sie Jugendliche, die keine Lust auf Spanisch haben?',
      'Was sind Ihre Stärken und Schwächen als Lehrerin?',
      'Wie bereiten Sie Lernende auf eine Prüfung wie telc, Goethe oder DELE vor?',
      'Wie gehen Sie mit einem Konflikt in der Klasse um?',
      'Wie arbeiten Sie mit Eltern zusammen?',
      'Warum sollten wir uns gerade für Sie entscheiden?',
      'Welche Gehaltsvorstellung haben Sie?',
      'Wo sehen Sie sich in fünf Jahren?',
      'Wie würden Sie Zugewanderte aus verschiedenen Ländern beim Ankommen in Deutschland unterstützen?',
      'Worin unterscheidet sich der Unterricht in Kolumbien von dem in Deutschland?',
      'Beschreiben Sie eine Unterrichtsstunde, die besonders gut gelaufen ist.',
      'Wie bringen Sie Landeskunde und Interkulturalität in Ihren Unterricht?',
      'Wie planen Sie eine Probestunde von 45 Minuten für eine Gruppe auf A2-Niveau?',
      'Wie gehen Sie mit Lernenden um, die nicht alphabetisiert sind?'
    ]},
    tecnica: {tag:'Pregunta de didáctica', topics:[
      'enfoque comunicativo y orientado a la acción (Handlungsorientierung)',
      'el MCER/GER y las Kann-Beschreibungen',
      'fases de una clase (Einstieg, Präsentation/Semantisierung, Übung, Transfer)',
      'corrección de errores orales y escritos',
      'diferenciación interna (Binnendifferenzierung) en grupos heterogéneos',
      'enseñanza del vocabulario',
      'enseñanza de la gramática: inductiva y deductiva',
      'diferencias entre DaF y DaZ',
      'alfabetización de adultos migrantes',
      'evaluación, pruebas y rúbricas',
      'enseñanza de la pronunciación y la prosodia',
      'motivación y manejo de grupo',
      'interculturalidad y Landeskunde',
      'medios digitales en la clase de idiomas',
      'preparación para exámenes telc, Goethe y DELE',
      'plurilingüismo y español como lengua de herencia'
    ]},
    ingles: {tag:'Alemán profesional'}
  };

  const COURSES = [
    {id:'aleman', name:'Alemán profesional docente', intro:'Tu alemán ya es C1.2: este curso lo lleva al alemán que se usa en un colegio, una academia o una universidad en Alemania: lenguaje de aula, explicaciones de gramática, retroalimentación, correos formales, reuniones con padres y presentaciones. Meta: acercarte a C2 en lo que más vas a usar.', levels:[
      L('Alemán para el aula', [
        ['al1','Lenguaje de aula','Escribe 30 frases de aula en alemán (Unterrichtssprache): saludar, dar consignas, organizar grupos, pedir silencio, cerrar la clase. Adáptalas a dos niveles: A1 y B1.','Tu lista en una tabla A1 / B1.','Frases correctas y naturales; la versión A1 es de verdad más simple; cubre todas las partes de una clase.', 1],
        ['al2','Explicar gramática en alemán','Graba una explicación de 3 minutos en alemán sencillo de un tema de A2 (por ejemplo el Perfekt o los verbos con preposición), con ejemplos y una mini práctica.','Enlace o archivo del audio o video, y el guion.','Explicación clara para A2, ejemplos correctos, pronunciación comprensible, termina con práctica.'],
        ['al3','Corregir y dar retroalimentación','Corrige un texto de 150 palabras de un alumno B1 (te lo da la lección) con un código de corrección y escribe una retroalimentación motivadora en alemán.','Captura del texto corregido y tu retroalimentación.','Errores bien marcados con código, retroalimentación concreta, tono positivo y alemán correcto.']]),
      L('Alemán para trabajar en Alemania', [
        ['al4','Correos formales','Escribe tres correos formales en alemán: a la dirección de un colegio pidiendo una cita, a una academia preguntando por vacantes y a los padres de un alumno.','Los tres correos.','Registro formal correcto (Sie, Betreff, Anrede, Grußformel), claros y sin errores.', 1],
        ['al5','Reunión con padres','Prepara y graba una simulación de reunión con padres (Elterngespräch) de 5 minutos: avances, dificultades y acuerdos.','Guion y grabación.','Estructura clara, lenguaje respetuoso y preciso, propone acuerdos concretos.'],
        ['al6','Vocabulario de la profesión','Arma tu glosario de 60 términos de didáctica en alemán (Lernziel, Sozialform, Binnendifferenzierung, Lernstand…) con definición corta y ejemplo.','Tu glosario.','Términos correctos, definiciones propias, ejemplos de clase reales.']]),
      L('Hacia C2', [
        ['al7','Texto argumentativo','Escribe una Erörterung de 400 palabras sobre "Mehrsprachigkeit in der Schule: Chance oder Herausforderung?".','Tu texto.','Estructura argumentativa, conectores variados, registro académico, pocos errores.'],
        ['al8','Presentación de tu método','Prepara y graba una presentación de 5 minutos en alemán sobre cómo enseñas, como si fuera para una comisión de selección.','Diapositivas y grabación.','Mensaje claro, ejemplos de clase, alemán fluido y preciso, buen manejo del tiempo.', 1],
        ['al9','Pronunciación y prosodia','Graba un texto de 1 minuto, escucha tus errores de acento, entonación y sonidos difíciles (ü, ö, ch, r) y vuelve a grabarlo mejorado.','Las dos grabaciones y tu lista de mejoras.','Diferencia audible entre la primera y la segunda versión, errores bien identificados.']])]},
    {id:'didactica', name:'Didáctica DaF/DaZ y ELE', intro:'Cómo se planean y dan las clases de idiomas en Alemania: planes de clase por fases, objetivos según el MCER, materiales propios, grupos de migrantes, niños con español como lengua de herencia y evaluación.', levels:[
      L('Planear la clase', [
        ['dd1','Plan de clase de 45 minutos','Haz un Unterrichtsentwurf de 45 minutos para un grupo A2 de adultos sobre "Beim Arzt": objetivo, fases (Einstieg, Präsentation/Semantisierung, Übung, Transfer), tiempos, forma social y materiales.','Tu plan de clase en tabla.','Objetivo medible, fases completas con tiempos, actividades coherentes con el objetivo.', 1],
        ['dd2','Objetivos con el MCER','Redacta los objetivos de una unidad de 4 clases con Kann-Beschreibungen (descriptores) del MCER/GER para A1 y para B1.','Tu tabla de objetivos.','Objetivos observables, nivel correcto, conectados con actividades.'],
        ['dd3','Ficha de trabajo en tres niveles','Diseña una ficha (Arbeitsblatt) sobre un mismo texto con tres versiones: apoyo, estándar y reto.','Las tres versiones en PDF o captura.','Diferencias reales de dificultad, consignas claras, diseño limpio.']]),
      L('Grupos reales en Alemania', [
        ['dd4','Clase para migrantes adultos','Planea una clase de alemán para migrantes adultos de nivel A1 sobre buscar vivienda (Wohnungssuche), al estilo de los cursos de integración.','Plan de clase y material.','Tema de la vida diaria, apoyo visual, tareas reales (leer un anuncio, llamar), tiempos realistas.', 1],
        ['dd5','Español como lengua de herencia','Planea una clase de español para niños colombo-alemanes de 8 a 10 años que hablan español en casa pero no lo escriben.','Plan de clase y una actividad.','Actividades de lectura y escritura adecuadas a la edad, usa lo que ya saben, lúdica.'],
        ['dd6','Español para alemanes','Planea una clase de español A1 para adultos alemanes en una Volkshochschule, con un tema de cultura colombiana.','Plan de clase y material.','Errores típicos de germanohablantes previstos, cultura bien integrada, práctica oral.']]),
      L('Evaluar y diferenciar', [
        ['dd7','Prueba modelo','Arma una prueba corta tipo telc o Goethe A2 (leer, escuchar, escribir, hablar) con su clave.','Prueba y clave.','Formato fiel al examen, nivel correcto, clave sin errores.'],
        ['dd8','Rúbrica de expresión oral','Haz una rúbrica de expresión oral para B1 con 4 criterios y 4 niveles, y úsala para evaluar una grabación.','Rúbrica y evaluación.','Criterios claros y observables, niveles bien diferenciados, evaluación coherente.'],
        ['dd9','Grupo heterogéneo','Rediseña una de tus clases para un grupo con niveles A1 a B1 en el mismo salón (Binnendifferenzierung).','Plan diferenciado.','Tareas por nivel, misma meta comunicativa, organización del tiempo y del grupo.']])]},
    {id:'digital', name:'Herramientas digitales para enseñar', intro:'Los programas que más se piden a una profesora de idiomas: Canva para materiales, Wordwall y Kahoot para practicar, Genially y H5P para clases interactivas, Google Classroom o Moodle para el aula virtual, y OBS con CapCut para grabar y editar clases.', levels:[
      L('Materiales visuales', [
        ['dg1','Canva: tu identidad de clase','En Canva crea una plantilla con tus colores y letra, y con ella una ficha de vocabulario y una presentación de 6 diapositivas para una clase.','Enlace o capturas de la ficha y la presentación.','Diseño coherente y legible, buena jerarquía, imágenes con licencia, listo para usar en clase.', 1],
        ['dg2','Wordwall o Quizlet','Crea en Wordwall o Quizlet tres actividades de vocabulario (emparejar, ordenar, completar) para un tema A2.','Enlaces de las actividades.','Vocabulario correcto, actividades variadas, consignas en alemán sencillo.'],
        ['dg3','Kahoot o Mentimeter','Arma un repaso en vivo de 10 preguntas con Kahoot o Mentimeter y una encuesta para abrir la clase.','Enlace y captura.','Preguntas claras de distinto tipo, nivel adecuado, sirve de verdad para repasar.']]),
      L('Clases interactivas y aula virtual', [
        ['dg4','Genially: lección interactiva','Crea en Genially una lección interactiva o un escape room de 15 minutos para B1.','Enlace del Genially.','Navegación clara, retos con retroalimentación, contenido correcto y del nivel.', 1],
        ['dg5','H5P en Moodle o Lumi','Crea con H5P (en Moodle o en la app Lumi) un video interactivo o un ejercicio de arrastrar y completar.','Captura o archivo .h5p.','Ejercicio funcional, retroalimentación automática, consignas claras.'],
        ['dg6','Aula virtual','Organiza en Google Classroom o Moodle un curso con 2 unidades, tareas, rúbrica y anuncios.','Capturas del curso.','Estructura ordenada, tareas con fecha y rúbrica, mensajes claros para alumnos.']]),
      L('Video y clases en línea', [
        ['dg7','Grabar una clase con OBS','Con OBS Studio graba una mini clase de 5 minutos con pantalla y cámara.','El video.','Audio limpio, cámara y pantalla bien ubicadas, se ve y se oye bien.', 1],
        ['dg8','Editar con CapCut','Edita en CapCut o DaVinci Resolve un video de 3 minutos con cortes, subtítulos y una portada.','El video editado.','Ritmo ágil, subtítulos correctos, portada clara.'],
        ['dg9','Clase en vivo en línea','Planea y da una clase de 30 minutos por Zoom o Teams con salas pequeñas (breakout rooms) y una herramienta interactiva.','Plan y capturas.','Interacción real, tiempos bien manejados, uso de salas y herramienta.']])]},
    {id:'cursopropio', name:'Crea tu curso práctico', intro:'Diseña, prueba y publica un curso propio, por ejemplo "Alemán A1 para colombianos que se van a Alemania" o "Spanisch für Anfänger – mit Blick auf Kolumbien". Es la mejor muestra de lo que sabes hacer.', levels:[
      L('Diseñar', [
        ['cp1','Público y meta del curso','Define a quién va dirigido tu curso, qué problema le resuelve, qué nivel tiene al empezar y al terminar, y en qué formato será (en vivo, grabado o mixto).','Ficha del curso de 1 página.','Público concreto, resultado medible, formato realista.', 1],
        ['cp2','Programa de 8 semanas','Arma el programa (syllabus) de 8 semanas con objetivos por semana según el MCER, temas, actividades y evaluación.','El programa en tabla.','Progresión lógica, objetivos medibles, carga realista por semana.'],
        ['cp3','Primera unidad completa','Produce la unidad 1 completa: plan, presentación, ficha, actividad interactiva y tarea.','Enlaces o archivos de la unidad.','Unidad lista para dar, materiales coherentes entre sí y con el objetivo.']]),
      L('Probar y publicar', [
        ['cp4','Página del curso','Haz la página de tu curso en Canva Websites o Google Sites: para quién es, qué aprende, horario, precio y cómo inscribirse.','Enlace de la página.','Mensaje claro, precio y llamada a la acción visibles, se ve bien en el celular.'],
        ['cp5','Clase muestra grabada','Graba una clase muestra de 10 minutos para mostrar en tu página.','El video.','Muestra tu estilo, buen audio y video, termina invitando a inscribirse.', 1],
        ['cp6','Piloto con alumnos','Da la unidad 1 a 3 personas, recoge sus opiniones con una encuesta y escribe qué vas a cambiar.','Resultados de la encuesta y tus cambios.','Encuesta útil, cambios concretos a partir de los resultados.']])]},
    {id:'alemania', name:'Trabajar en Alemania', intro:'Todo lo que piden para conseguir trabajo como profesora en Alemania: hoja de vida y carta al estilo alemán, reconocimiento de tu título, dónde buscar, clase de prueba (Probestunde) y entrevista. Las reglas cambian según el estado federado (Bundesland), así que cada trabajo te pide verificar en la fuente oficial.', levels:[
      L('Documentos', [
        ['de1','Lebenslauf alemán','Haz tu hoja de vida en formato alemán (tabular, antecedentes en orden cronológico inverso, datos de idiomas con nivel MCER y TestDaF).','Tu Lebenslauf en PDF.','Formato alemán correcto, 1 a 2 páginas, sin errores, logros docentes concretos.', 1],
        ['de2','Anschreiben','Escribe dos cartas de presentación en alemán: una para una academia de idiomas y otra para un puesto en una universidad o colegio.','Las dos cartas.','Adaptadas a cada lugar, estructura alemana, una página, tono profesional.'],
        ['de3','Mapa de reconocimiento','Investiga y resume qué necesitas para cada camino: enseñar en cursos de integración (aprobación del BAMF como docente, § 15 IntV), en colegios públicos (Anerkennung en el Bundesland: es profesión regulada, suele pedir dos asignaturas y puede exigir una Ausgleichsmaßnahme), y en academias, VHS o colegios privados o internacionales (ahí basta normalmente la Zeugnisbewertung de la ZAB).','Tu tabla con requisitos, dónde se pide y enlaces oficiales.','Requisitos por camino, fuentes oficiales citadas, próximos pasos claros.', 1]]),
      L('Buscar y postular', [
        ['de4','Mapa de empleadores','Arma una lista de 15 posibles empleadores en la ciudad que te interese: Volkshochschulen, academias, entidades de cursos de integración, centros de idiomas de universidades, colegios privados o internacionales, clases de lengua de herencia y plataformas online.','Tu lista con enlaces y contacto.','Variedad de tipos de empleador, datos reales y verificados, prioridad marcada.'],
        ['de5','Probestunde','Planea y graba una clase de prueba de 15 minutos como la que piden en un proceso de selección.','Plan y video.','Inicio atractivo, objetivo claro, interacción, cierre con verificación.', 1],
        ['de6','Respuestas para la entrevista','Prepara en alemán tus respuestas a 10 preguntas típicas usando el método STAR (situación, tarea, acción, resultado).','Tus 10 respuestas.','Ejemplos reales de tu experiencia, estructura STAR, alemán natural.']]),
      L('Red profesional', [
        ['de7','Perfil profesional en línea','Actualiza tu perfil de LinkedIn o Xing en alemán con titular, resumen, experiencia y certificados.','Capturas del perfil.','Titular claro, palabras clave de la profesión, coherente con tu Lebenslauf.'],
        ['de8','Portafolio docente','Publica tu portafolio en Google Sites o Canva con tu presentación, 3 materiales, una clase grabada y certificados.','Enlace del portafolio.','Ordenado, rápido de recorrer, muestra lo mejor de tu trabajo.', 1],
        ['de9','Contactar instituciones','Escribe y envía 5 mensajes a instituciones de tu lista presentándote y ofreciendo una clase de prueba.','Los mensajes enviados (sin datos privados).','Mensajes personalizados, cortos, con enlace a tu portafolio.']])]},
    {id:'espanol', name:'Español como lengua extranjera', intro:'Enseñar español en Alemania: a alemanes que lo aprenden desde cero, a niños y jóvenes que lo hablan en casa, y a quienes preparan el DELE o el SIELE. Incluye cultura colombiana y variedades del español.', levels:[
      L('Español para germanohablantes', [
        ['ec1','Errores típicos de germanohablantes','Haz una guía con los 12 errores más comunes de los germanohablantes al aprender español (ser y estar, género, subjuntivo, r y j…) con ejercicios para cada uno.','Tu guía.','Errores reales y bien explicados, ejercicios útiles, ejemplos correctos.', 1],
        ['ec2','Colombia en la clase','Diseña una unidad de cultura colombiana (Landeskunde) para A2–B1: regiones, música, comida y expresiones.','La unidad.','Cultura actual y sin estereotipos, actividades comunicativas, nivel correcto.'],
        ['ec3','Variedades del español','Prepara una clase comparando el español de Colombia y el de España: pronunciación, vocabulario y trato (tú, usted, vos).','Plan y material.','Comparación correcta, ejemplos auténticos, actividad de práctica.']]),
      L('Herencia y certificaciones', [
        ['ec4','Lectura y escritura para niños bilingües','Crea un mini programa de 4 clases de lectura y escritura en español para niños colombo-alemanes.','El programa y una ficha.','Progresión clara, adecuado a la edad, aprovecha lo que ya hablan.'],
        ['ec5','Taller con familias','Prepara un taller de 60 minutos para familias colombianas en Alemania sobre cómo mantener el español en casa.','Plan y presentación.','Consejos prácticos, actividades para hacer en casa, tono cercano.'],
        ['ec6','Preparar el DELE','Explica la estructura del DELE B1 (4 pruebas: comprensión de lectura 70 min, comprensión auditiva 40 min, expresión e interacción escritas 60 min, expresión e interacción orales 15 + 15 min de preparación; dos grupos y mínimo 30 puntos en cada uno) y arma una sesión de preparación de la prueba oral.','Resumen y sesión.','Estructura correcta del examen, práctica realista, criterios de evaluación claros.', 1]])]}
  ];

  COURSES.push(
    {id:'ia', name:'Herramientas de IA para docentes', intro:'De básico a avanzado: usar asistentes de IA (Gemini, ChatGPT, Claude), NotebookLM, DeepL y herramientas de voz para preparar clases, materiales y retroalimentación más rápido, sin perder la calidad ni la protección de datos de los alumnos (en Alemania rige el RGPD/DSGVO).', levels:[
      L('Básico: pedirle bien a la IA', [
        ['ia1','Tu primer prompt docente','Pídele a un asistente de IA un texto de lectura A2 sobre un tema de la vida diaria. Repite el pedido tres veces mejorándolo: nivel MCER, longitud, vocabulario meta y tipo de ejercicio. Compara los resultados.','Los tres prompts, las tres respuestas y qué cambió.','Cada prompt es más preciso que el anterior; el texto final es del nivel pedido y sin errores.', 1],
        ['ia2','Revisar lo que da la IA','Pídele a la IA 10 ejercicios de gramática B1 y revísalos como profesora: marca errores, nivel equivocado o ejemplos poco naturales, y corrígelos.','Ejercicios con tus correcciones.','Detecta errores reales de la IA, corrige con criterio y explica por qué.'],
        ['ia3','Protección de datos','Escribe tus reglas para usar IA en clase: qué datos de alumnos nunca pegas en una IA, cómo anonimizas un texto y qué le dices a la institución.','Tu guía de una página.','Reglas claras y aplicables, menciona el RGPD/DSGVO y la anonimización.']]),
      L('Intermedio: materiales con IA', [
        ['ia4','Unidad completa con IA','Usa la IA para producir una unidad A2 (texto, vocabulario, 3 ejercicios, actividad oral) y luego edítala y diséñala en Canva.','La unidad final y los prompts que usaste.','Material coherente y del nivel, editado por ti, diseño limpio.', 1],
        ['ia5','NotebookLM con tus fuentes','Carga en NotebookLM tus propios materiales de un tema y genera una guía de estudio, preguntas y un resumen en audio para alumnos B1.','Capturas y el material generado.','Usa solo fuentes propias o con permiso, revisa la exactitud, el resultado sirve en clase.'],
        ['ia6','Retroalimentación más rápida','Crea con IA una rúbrica y una plantilla de comentarios para textos B1; úsala en 3 textos (anonimizados) y ajusta lo que la IA hizo mal.','Rúbrica, comentarios y tus ajustes.','Comentarios útiles y en tono motivador, revisados por ti, sin datos personales.']]),
      L('Avanzado: tu propio asistente', [
        ['ia7','Asistente de conversación','Diseña las instrucciones de un asistente (Gem de Gemini o GPT personalizado) que conversa con alumnos A2 sobre un tema, corrige con suavidad y no responde fuera del tema.','Las instrucciones y una conversación de prueba.','Instrucciones claras de rol, nivel, límites y forma de corregir; la prueba lo demuestra.', 1],
        ['ia8','Banco de exámenes con IA','Genera con IA un banco de 40 preguntas tipo examen A2/B1, verifica cada respuesta y organízalo en Moodle o Google Forms con corrección automática.','Enlace o capturas del banco.','Preguntas verificadas, niveles correctos, corrección automática funcionando.'],
        ['ia9','Taller para colegas','Prepara un taller de 45 minutos para otros profesores sobre cómo usar IA en la clase de idiomas, con buenas prácticas y riesgos.','Presentación y guion.','Ejemplos reales, buenas prácticas y riesgos (errores, sesgos, datos), aplicable al día siguiente.']])]},
    {id:'admin', name:'Administración académica', intro:'Lo que hace una coordinadora o jefa de área en una academia, Volkshochschule o colegio: planear la oferta de cursos, ubicar alumnos por nivel, organizar horarios y docentes, llevar registros y evaluar la calidad.', levels:[
      L('Organizar cursos', [
        ['ad1','Oferta de cursos por niveles','Arma la oferta de un semestre para una academia: cursos A1 a C1, horas por nivel, horarios, cupos y precio por curso (supuestos tuyos).','Tu tabla de oferta.','Progresión MCER coherente, horas realistas, horarios sin choques.', 1],
        ['ad2','Prueba de nivel','Diseña una prueba de ubicación corta (escrita y oral) y una tabla para decidir el nivel de cada alumno.','Prueba y tabla de decisión.','Cubre varios niveles, criterios claros, se aplica en menos de 30 minutos.'],
        ['ad3','Horarios y docentes','Organiza en Excel o Google Sheets los horarios de 6 cursos y 3 docentes, con salones y reemplazos.','La hoja de cálculo.','Sin choques de horario, reemplazos previstos, fácil de actualizar.']]),
      L('Registros y calidad', [
        ['ad4','Registro académico','Crea en Sheets o Moodle el registro de un curso: asistencia, notas por competencia y alertas de alumnos en riesgo.','Capturas del registro.','Fórmulas o reglas funcionando, alertas claras, datos protegidos.', 1],
        ['ad5','Encuesta de calidad','Diseña la encuesta de fin de curso para alumnos y un informe de una página con los resultados y mejoras.','Encuesta e informe de ejemplo.','Preguntas útiles y neutrales, informe con decisiones concretas.'],
        ['ad6','Plan de estudios institucional','Escribe el plan de estudios (Curriculum) de un programa A1–B1 para adultos: objetivos por nivel, materiales, evaluación y certificación.','El documento.','Alineado al MCER, coherente entre niveles, evaluación y certificado definidos.']]),
      L('Coordinación', [
        ['ad7','Inducción de docentes','Prepara el manual de inducción para un docente nuevo: normas, plataforma, evaluación, comunicación con alumnos.','El manual.','Completo y breve, se entiende sin explicación adicional.'],
        ['ad8','Presupuesto de un curso','Calcula el costo y el punto de equilibrio de un curso: honorarios, sala o plataforma, materiales y número mínimo de alumnos.','Tu hoja de cálculo.','Cálculos correctos, supuestos claros, punto de equilibrio bien explicado.', 1],
        ['ad9','Plan de mejora','A partir de datos de ejemplo (deserción, notas, encuestas), propone un plan de mejora de 3 meses con metas medibles.','El plan.','Diagnóstico basado en datos, metas medibles, responsables y fechas.']])]},
    {id:'altovalor', name:'Cursos prácticos de alto valor', intro:'Los cursos que más se piden y mejor se pagan en Alemania: alemán para el trabajo, alemán para salud y cuidado, preparación de exámenes oficiales, clases a empresas y español de negocios. Cada uno termina con un producto que puedes vender u ofrecer.', levels:[
      L('Alemán para el trabajo', [
        ['av1','Deutsch für den Beruf B1–B2','Diseña un módulo de 4 clases de alemán laboral: entrevista, correos, llamadas y reuniones, con situaciones reales.','El módulo con materiales.','Situaciones auténticas del trabajo, progresión clara, tareas reales.', 1],
        ['av2','Alemán para salud y cuidado','Diseña una clase B1–B2 para personal de enfermería o cuidado: conversación con pacientes, informe de turno (Übergabe) y vocabulario médico básico.','Plan y material.','Vocabulario y situaciones correctas del sector, práctica oral realista.'],
        ['av3','Clases para empresas','Escribe una propuesta de curso de alemán o español para una empresa: análisis de necesidades, objetivos, horario, precio y cómo se mide el avance.','La propuesta en PDF.','Profesional y concreta, objetivos medibles, precio y condiciones claros.', 1]]),
      L('Exámenes y negocios', [
        ['av4','Curso intensivo de examen','Diseña un curso intensivo de 4 semanas para aprobar un examen oficial (telc, Goethe o DELE): cronograma, simulacros y estrategias por prueba.','El cronograma y un simulacro.','Formato fiel al examen, simulacros con clave, estrategias por cada parte.'],
        ['av5','Ser examinadora','Investiga qué piden telc, el Goethe-Institut o el Instituto Cervantes para ser examinadora certificada y arma tu plan para lograrlo.','Tabla de requisitos con enlaces oficiales y tu plan.','Requisitos verificados en la fuente oficial, plan con fechas.'],
        ['av6','Español de negocios','Diseña un curso corto de español de negocios para alemanes que trabajan con Latinoamérica: reuniones, correos, cultura de negocios en Colombia.','Programa y una clase completa.','Situaciones de negocios reales, cultura bien tratada, nivel adecuado.']]),
      L('Vender tu curso', [
        ['av7','Precio y oferta','Define el precio de 3 productos (clase individual, curso grupal online, taller para empresa) comparando con la competencia en tu ciudad o en plataformas.','Tabla de precios con comparación.','Precios justificados con datos reales, oferta clara.'],
        ['av8','Lanzamiento','Planea el lanzamiento de uno de tus cursos: página, publicación en redes, mensaje a contactos y una clase gratuita de muestra.','Plan de lanzamiento y piezas.','Plan de 2 semanas, piezas listas, llamada a la acción clara.', 1],
        ['av9','Testimonios y mejora','Recoge la opinión de tus primeros alumnos (con su permiso), mide resultados y decide qué mejorar del curso.','Testimonios, resultados y decisiones.','Permiso documentado, resultados medidos, mejoras concretas.']])]}
  );

  const CERTS = {
    bamf: 'Revisar con el BAMF tu aprobación como docente de cursos de integración (§ 15 IntV): directa solo con un título de DaF/DaZ; con otra licenciatura, normalmente la Zusatzqualifizierung DaZ (ZQ DaZ); C1 siempre; para cursos de alfabetización, aprobación adicional',
    anerkennung: 'Iniciar el trámite que corresponda a tu camino: Anerkennung como docente en el Bundesland (colegio público, profesión regulada) o Zeugnisbewertung de la ZAB (academias, VHS, colegios privados)'
  };
  const METAS = [
    {t:'Portafolio docente digital', why:'Lo básico para mostrar cómo enseñas: planes de clase, materiales propios y tu primera clase grabada.', parts:[{c:'didactica', lv:[0]}, {c:'digital', lv:[0]}, {c:'ia', lv:[0]}, {c:'aleman', lv:[0]}, {score:'entrevista', min:7, t:'Entrevista en alemán con promedio de 7 o más'}]},
    {t:'Mi curso práctico listo', why:'Un curso propio diseñado, probado y publicado: tu mejor carta de presentación.', parts:[{c:'cursopropio', lv:[0,1]}, {c:'digital', lv:[1]}, {c:'ia', lv:[1]}, {c:'espanol', lv:[0]}, {c:'altovalor', lv:[0]}]},
    {t:'Lista para postularme en Alemania', why:'Documentos en regla, reconocimiento en marcha, clase de prueba y entrevista preparadas.', parts:[{c:'alemania', lv:[0,1]}, {c:'aleman', lv:[1]}, {c:'didactica', lv:[1]}, {cert:'bamf'}, {cert:'anerkennung'}, {count:'apps', min:10, t:'10 postulaciones enviadas'}, {score:'entrevista', min:8, t:'Entrevista en alemán con promedio de 8 o más'}]},
    {t:'Profesora competitiva internacional', why:'Lo que te diferencia: alemán cercano a C2, IA avanzada, administración académica, cursos de alto valor y red profesional.', parts:[{c:'aleman', lv:[2]}, {c:'didactica', lv:[2]}, {c:'digital', lv:[2]}, {c:'ia', lv:[2]}, {c:'admin', lv:[0,1,2]}, {c:'altovalor', lv:[1,2]}, {c:'espanol', lv:[1]}, {c:'alemania', lv:[2]}]}
  ];

  const IMG = n => 'img/idiomas/' + n + '.jpg';
  const RUTAS = [
    {id:'integracion', name:'Alemán para migrantes', img:IMG('integracion'), tag:'DaZ y cursos de integración', para:'Quieres enseñar alemán a adultos que acaban de llegar, entre ellos colombianos: vida diaria, trabajo y examen final de los cursos de integración. Ojo: en 2026 el BAMF frenó y luego reabrió solo en parte la admisión de participantes voluntarios, y en 2025 recortó los cursos de alemán para el trabajo (BSK); revisa cómo está la demanda en tu ciudad.', courses:['didactica','aleman','alemania','altovalor','digital','ia']},
    {id:'escuela', name:'Colegios y lengua de herencia', img:IMG('escuela'), tag:'Niños, jóvenes y HSU (Herkunftssprachlicher Unterricht)', para:'Te ves en un colegio: alemán para alumnos que llegan sin el idioma o español para niños que lo hablan en casa.', courses:['didactica','espanol','alemania','aleman','ia']},
    {id:'universidad', name:'Universidad y centros de idiomas', img:IMG('universidad'), tag:'Lektorin · Lehrkraft für besondere Aufgaben (LfbA)', para:'Te atrae el ambiente académico: cursos de español o alemán en centros de idiomas universitarios y puestos de lectora.', courses:['aleman','didactica','alemania','espanol','admin','ia']},
    {id:'ele', name:'Español para alemanes', img:IMG('ele'), tag:'Volkshochschulen y academias', para:'Quieres enseñar español a adultos alemanes que lo aprenden por viaje, trabajo o gusto, con mucha cultura colombiana.', courses:['espanol','didactica','digital','cursopropio','altovalor']},
    {id:'online', name:'Profesora online y cursos propios', img:IMG('online'), tag:'Tu propio proyecto', para:'Prefieres crear y vender tus propios cursos en línea, con horario flexible y alumnos de cualquier lugar.', courses:['cursopropio','digital','ia','altovalor','aleman','espanol']},
    {id:'materiales', name:'Diseño de materiales digitales', img:IMG('materiales'), tag:'Canva, Genially y H5P', para:'Disfrutas diseñando fichas, actividades interactivas y videos; puedes trabajar para editoriales, academias o plataformas.', courses:['digital','ia','cursopropio','didactica','aleman']}
  ];

  const VOCQ = [
    {q:'¿A quién te imaginas enseñando en Alemania?', h:'Piensa en el grupo con el que más disfrutarías una clase.', o:[
      ['Adultos que acaban de llegar y necesitan el alemán para vivir allí', {integracion:3, escuela:1}],
      ['Niños y jóvenes en un colegio', {escuela:3, integracion:1}],
      ['Estudiantes universitarios', {universidad:3, ele:1}],
      ['Adultos alemanes que quieren aprender español', {ele:3, online:1}]]},
    {q:'¿Qué idioma te gustaría enseñar más?', h:'Puedes enseñar los dos; elige el que más te mueve hoy.', o:[
      ['Alemán como segunda lengua para migrantes', {integracion:3}],
      ['Español a alemanes', {ele:3, universidad:1}],
      ['Español a niños que lo hablan en casa', {escuela:3}],
      ['Los dos, en cursos que yo misma diseñe', {online:3, materiales:1}]]},
    {q:'¿Dónde te ves trabajando?', h:'No tiene que ser para siempre.', o:[
      ['En una Volkshochschule o una academia', {integracion:2, ele:2}],
      ['En un colegio', {escuela:3}],
      ['En una universidad', {universidad:3}],
      ['Desde mi casa, en línea', {online:3, materiales:2}]]},
    {q:'¿Qué parte de tu trabajo disfrutas más?', h:'Lo que harías aunque nadie te lo pidiera.', o:[
      ['Estar frente al grupo y hacer que hablen', {integracion:2, ele:2, escuela:1}],
      ['Diseñar materiales bonitos e interactivos', {materiales:3, online:1}],
      ['Investigar y preparar clases a fondo', {universidad:3}],
      ['Acompañar a las personas en su proceso de adaptación', {integracion:2, escuela:2}]]},
    {q:'¿Qué programa te gustaría dominar primero?', h:'El instructor arma tus primeros trabajos con esta respuesta.', o:[
      ['Canva, para fichas y presentaciones', {materiales:2, ele:1}],
      ['Genially o H5P, para clases interactivas', {materiales:2, online:1}],
      ['OBS y CapCut, para grabar y editar clases', {online:3}],
      ['Moodle o Google Classroom, para un aula virtual', {universidad:1, online:1, integracion:1}]]},
    {q:'¿Qué te preocupa más del proceso en Alemania?', h:'Lo trabajamos primero.', o:[
      ['El reconocimiento de mi título', {escuela:2, integracion:2}],
      ['La entrevista y la clase de prueba en alemán', {universidad:1, integracion:1, ele:1}],
      ['Conseguir los primeros alumnos o el primer contrato', {online:2, ele:1}],
      ['No tener materiales propios para mostrar', {materiales:2, online:1}]]}
  ];

  const prompts = {
    vocMotivo: 'Eres orientadora de carrera de profesoras de idiomas que quieren trabajar en Alemania. Una profesora colombiana de alemán y español (alemán C1.2, TestDaF TDN 4) respondió este analista de vocación:',
    tecnicaQ: (topic, recent) => `${PERFIL}\n\nEres formadora de profesores de DaF/DaZ y ELE en Alemania y entrevistas a una docente. Haz UNA pregunta corta de didáctica, en alemán, sobre: ${topic}. Que se pueda responder hablando 1 o 2 minutos, como en una entrevista para un colegio, una academia o una universidad. No repitas estas: ${JSON.stringify(recent)}.\nDevuelve solo JSON: {"pregunta":"..."}`,
    inglesQ: (level, recent) => `${PERFIL}\n\nDu führst ein Vorstellungsgespräch für eine Stelle als Lehrkraft (Deutsch als Fremd- oder Zweitsprache oder Spanisch) an einer Schule, Volkshochschule, Sprachschule oder Universität in Deutschland. Das Niveau der Kandidatin ist ${level}. Stelle EINE Frage auf Deutsch auf C1–C2-Niveau, typisch für Bewerbungsgespräche, Schulalltag, Elternarbeit, Teamarbeit oder Unterrichtsmethoden. Wiederhole nicht: ${JSON.stringify(recent)}.\nGib nur JSON zurück: {"pregunta":"..."}`,
    evalEntrevista: 'Eres una instructora de carrera honesta y clara. Evalúa la respuesta (dada en alemán) como lo haría una comisión de selección de un colegio, una Volkshochschule, una academia o una universidad en Alemania: contenido, ejemplos concretos de clase, relación con la enseñanza de alemán o español, alemán correcto y natural a nivel C1–C2, duración adecuada (60–90 s hablando) y seguridad. Sé exigente: 8 o más solo si de verdad está lista. "bien" y "mejorar" en español sencillo; en "mejorar" incluye errores de alemán concretos con su corrección. "version_mejorada": cómo respondería ella misma, en alemán, primera persona, natural, máximo 120 palabras, SIN inventar experiencia ni datos que no estén en su perfil o en su respuesta. ',
    evalTecnica: 'Eres formadora de profesores de DaF/DaZ y ELE. Califica si la respuesta es correcta desde la didáctica, completa y bien argumentada, con ejemplos de clase. Si hay errores conceptuales, dilo claro en "mejorar"; señala también errores de alemán importantes. "bien" y "mejorar" en español sencillo. "version_mejorada": la respuesta bien planteada, en alemán, como la diría una buena docente en una entrevista, máximo 150 palabras. ',
    evalIngles: level => `Eres profesora de alemán y preparas a una docente con nivel ${level} para trabajar en Alemania. Califica según lo esperado para pasar de C1.2 a C2: gramática, vocabulario profesional, registro, cohesión y qué tan bien responde la pregunta. "bien" y "mejorar" en español; en "mejorar" cita lo que escribió y cómo se corrige. "version_mejorada": su respuesta corregida y mejorada en alemán, nivel C2, natural, máximo 100 palabras, sin inventar experiencia. `,
    planContexto: 'Trabaja como profesora, así que las tareas deben ser cortas (20-60 min) y realistas. Ejemplo de tarea específica: "Diseñar en Canva la ficha de vocabulario Beim Arzt para A2 con tu plantilla, 40 min".',
    planBusqueda: 'Incluye al menos una tarea de búsqueda de empleo o de contacto con una institución en Alemania',
    lessonIntro: 'como una buena formadora de profesores de idiomas: primero qué va a aprender y por qué le sirve en una clase o en un proceso de selección en Alemania',
    lessonTools: 'Si el trabajo usa un programa (Canva, Genially, H5P, Moodle, Google Classroom, Wordwall, Kahoot, OBS, CapCut), da los nombres de menús y botones tal como aparecen en el programa, en español y en inglés si la interfaz suele estar en inglés. Si es un plan de clase, usa la estructura de fases alemana (Einstieg, Präsentation/Semantisierung, Übung, Transfer) con tiempos y forma social. Si es alemán, da ejemplos en alemán y explica en español. Si el trabajo usa IA (Gemini, ChatGPT, Claude, NotebookLM, DeepL), da prompts de ejemplo listos para copiar, explica cómo revisar lo que produce la IA y recuerda no pegar datos personales de alumnos (RGPD/DSGVO). Si es administración académica, da plantillas concretas (tablas, fórmulas de Sheets o Excel). Si el trabajo trata de requisitos o trámites en Alemania, di que verifique en la fuente oficial del Bundesland o del BAMF, porque cambian.'
  };

  const texts = {
    title: 'Instructora de idiomas · Cuaderno de clase',
    topbar: 'Cuaderno de clase / Idiomas y cultura',
    coverAlt: 'Profesora sonriente en su escritorio del aula',
    coverImg: IMG('portada'),
    coverNote: 'Cuaderno de clase · Idiomas y cultura',
    eyebrow: 'Tu instructora de carrera · Alemania',
    h1: 'De profesora en Colombia a docente en Alemania',
    lead: 'Elige el camino que más te llama, desarrolla habilidades con los programas que se usan para enseñar, crea tus propios cursos prácticos y prepara tu entrevista y tu clase de prueba en alemán.',
    strip: [['6 rutas', 'Integración, colegios, universidad, español, online y materiales'], ['9 cursos', 'Alemán docente, didáctica, IA, programas, administración, alto valor y más'], ['A tu medida', 'Responde 6 preguntas y te armamos el programa']],
    railNote: 'Ruta personal<br>Idiomas y cultura',
    navTecnica: 'Didáctica', navIngles: 'Alemán',
    tecEyebrow: '06 — Didáctica', tecNote: 'DaF/DaZ y ELE', tecP: 'Preguntas de didáctica en alemán, como las que hacen en una entrevista para un colegio, una academia o una universidad.',
    ingEyebrow: '07 — Alemán', ingNote: 'C1.2 → C2 · trabajo y entrevista', ingP: 'Preguntas de entrevista y de trabajo en alemán. Las correcciones vienen en español y la versión mejorada en alemán C2.',
    entNote: 'Vorstellungsgespräch en alemán',
    catEyebrow: 'Catálogo de rutas · Idiomas y cultura', catH2: 'Aprende a hacer lo que hace una docente en Alemania',
    registroP: 'Anota cada vez que practiques un programa, alemán o didáctica.',
    featured: ['integracion', 'ele', 'online'],
    defaultTrack: 'ele',
    langLevel: 'C1.2 (TestDaF con TDN 4)',
    ttsLang: 'de'
  };

  window.CAREER_IDIOMAS = {PERFIL, PERFIL_CORTO, CONV, GOALS, SKILLS, MODES, COURSES, CERTS, METAS, RUTAS, VOCQ, prompts, texts};
})();
