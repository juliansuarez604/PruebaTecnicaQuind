1. ¿Qué fue lo más difícil de esta prueba?

La parte más desafiante fue el frontend: no por la lógica o la integración con el backend, sino por definir e implementar una interfaz coherente y accesible en un entorno muy sencillo y con tiempo limitado. El reto concreto fue traducir requisitos funcionales mínimos en una experiencia visual y de interacción que se sintiera profesional.

Lo resolví separando el código en archivos independientes (HTML, CSS y JavaScript) para mantener todo organizado. Usé CSS Grid y Flexbox para que la interfaz se viera bien en cualquier dispositivo. También implementé un sistema de notificaciones visuales (toasts) que muestran mensajes de éxito o error, y un buscador que filtra en tiempo real mientras el usuario escribe. Todo esto lo logré consultando documentación de MDN Web Docs, Stack Overflow para resolver dudas específicas, y tambien hice uso de heramientas de IA.


2. ¿Qué aprendiste nuevo? 
Lo nuevo que aprendí fue sobre Apache NiFi, que es un automatizador de flujos de datos muy fácil de usar, y posiblemente muy bueno para trabajarlo en futuras aplicaciones.

¿Cómo lo aprendí?
Lo aprendí consultando la documentación oficial de Apache NiFi, viendo tutoriales y videos en YouTube sobre casos de uso reales, y buscando información en internet sobre cómo integrar servicios externos con nifi. 


3. Si tuvieras una semana más, ¿qué mejorarías? 

Prioridad 1: Migrar el frontend a React 
Actualmente el frontend usa JavaScript vanilla, lo cual funciona pero es difícil de mantener cuando la aplicación crece. Migrar a React permitiría crear componentes reutilizables (como PaqueteCard, SearchBar, Toast), implementar un manejo de estado más robusto con Context API o Zustand, y agregar TypeScript para prevenir errores en tiempo de desarrollo. También facilitaría agregar rutas con React Router para tener vistas separadas como listado, detalle del paquete e historial.

Prioridad 2: Implementar tests automatizados
Agregaría tests unitarios en el backend usando pytest para verificar que las transiciones de estado funcionen correctamente y que las validaciones rechacen datos inválidos. En el frontend usaría Jest y Testing Library para probar funcionalidades como la búsqueda, creación de paquetes y cambios de estado. Esto garantizaría que futuras modificaciones no rompan funcionalidades existentes.

Prioridad 3: Sistema de autenticación y roles
Implementaría un sistema de login con JWT (JSON Web Tokens) para identificar usuarios, y roles como ADMIN (puede hacer todo), TRANSPORTISTA (solo cambia estados) y CLIENTE (solo ve sus paquetes). Esto incluiría páginas de login/registro en el frontend y middleware en el backend para proteger los endpoints según el rol del usuario. 


4. Pregunta técnica: ¿Cómo agregarías "historial de ubicaciones"?

Mi solución sería crear una nueva tabla llamada "historial_ubicaciones" en la base de datos, separada de la tabla principal de paquetes pero relacionada mediante una llave foránea. Esta tabla almacenaría cada cambio de estado con los siguientes datos: el ID del paquete al que pertenece, el nuevo estado, la ciudad donde ocurrió el cambio, y la fecha/hora exacta.

La relación sería de uno a muchos: un paquete puede tener múltiples registros de historial, pero cada registro pertenece a un solo paquete. Cada vez que se ejecute la función que cambia el estado de un paquete, además de actualizar el estado actual, se crearía automáticamente un nuevo registro en la tabla de historial con toda la información de ese momento.

Para consultar el historial completo de un paquete, crearía un nuevo endpoint en la API que reciba el ID del paquete y devuelva todos sus registros de historial ordenados por fecha. En el frontend, agregaría un botón "Ver Historial" en cada tarjeta de paquete que muestre una línea de tiempo visual con todas las ubicaciones por las que ha pasado.

Esta solución tiene varias ventajas: mantiene la tabla principal limpia y simple, permite trazabilidad completa del recorrido del paquete, es escalable (se pueden agregar campos como GPS o notas en el futuro), y el historial es inmutable (solo se crean registros nuevos, nunca se modifican los existentes), lo cual es importante para auditoría.
