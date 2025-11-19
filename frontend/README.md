# Frontend - Sistema de Seguimiento de Paquetes

Interfaz web desarrollada con **HTML, CSS y JavaScript**.

## Características

- **Sin instalaciones** - Solo necesitas un navegador
- **Listo para usar** - Abre el archivo HTML y funciona
- **Ligero y rápido** - Sin dependencias externas
- **Compatible** - Funciona en cualquier navegador moderno
- **Código modular** - Archivos separados para mejor organización

## Archivos

La aplicación está organizada en tres archivos separados:

- **`index.html`** - Estructura HTML
- **`styles.css`** - Estilos CSS
- **`app.js`** - Lógica JavaScript

Esta estructura modular facilita el mantenimiento y el trabajo en equipo.

## Cómo Usar

### Paso 1: Asegúrate que el Backend esté corriendo

```bash
cd backend
python -m uvicorn app.main:app --reload
```

El backend debe estar en: **http://localhost:8000**

### Paso 2: Abre el Frontend

**Opción A - Doble click:**
1. Ve a la carpeta `frontend/`
2. Doble click en `index.html`
3. Se abrirá en tu navegador predeterminado

**Opción B - Arrastrar y soltar:**
1. Abre tu navegador (Chrome, Firefox, Edge, etc.)
2. Arrastra el archivo `index.html` a la ventana del navegador

**Opción C - Servidor local (recomendado):**
```bash
cd frontend
python -m http.server 8080
# Abre: http://localhost:8080
```

### Paso 3: ¡Usar la aplicación! 

1. Verás el formulario para crear paquetes
2. Llena nombre y dirección
3. Click en "Crear Paquete"
4. El paquete aparecerá en la lista
5. Usa los botones para cambiar estados

## Funcionalidades

### Formulario de Creación
- Campos: Nombre destinatario y dirección
- Validación de campos obligatorios
- Mensajes de éxito/error
- Limpieza automática del formulario
- Notificaciones toast con sonido

### Buscador de Paquetes 
- Búsqueda en tiempo real
- Filtra por ID, nombre o dirección
- Contador de resultados encontrados
- Botón para limpiar búsqueda
- Sin resultados: mensaje informativo

### Demostración de Validación del Backend 
- **Selector manual de estados**: Permite intentar cambiar a cualquier estado
- **Botón de prueba**: Intenta la transición sin validación en el frontend
- **Mensajes claros**: Muestra si el backend aceptó o rechazó la transición
- **Objetivo**: Demostrar que el backend valida correctamente las reglas de negocio
- Ver [VALIDACION_BACKEND.md](VALIDACION_BACKEND.md) para más detalles

### Lista de Paquetes
- Muestra todos los paquetes en grid responsive
- Cards visuales con diseño moderno
- Estados codificados por colores:
  - **CREADO**  - Amarillo
  - **EN_TRANSITO**  - Azul
  - **ENTREGADO**  - Verde
- Botones para cambiar estado
- Validación de transiciones
- Contador total de paquetes

### Validaciones
- Solo permite transiciones válidas
- No permite saltar estados
- No permite retroceder
- Mensajes de error descriptivos

### UX/UI
- Diseño moderno y atractivo con gradientes
- Totalmente responsive (funciona en móviles y tablets)
- Animaciones suaves y transiciones
- Feedback visual inmediato
- Notificaciones toast animadas con sonido
- Loading spinner durante cargas
- Manejo de errores con reintentos

## Conexión con Backend

La aplicación se conecta automáticamente a:
```
http://localhost:8000
```

Si tu backend está en otra URL, edita la línea en el `<script>`:

```javascript
const API_BASE_URL = 'http://localhost:8000'; // Cambia esta URL si es necesario
```

## Navegadores Compatibles

Funciona en todos los navegadores modernos:

- Chrome/Edge (90+)
- Firefox (88+)
- Safari (14+)
- Opera (75+)

**Características usadas:**
- Fetch API
- Async/Await
- ES6+ (const, let, arrow functions, template literals)
- CSS Grid y Flexbox

## Solución de Problemas

### "No se pudo conectar con el servidor"

**Causa:** El backend no está ejecutándose.

**Solución:**
```bash
cd backend
python -m uvicorn app.main:app --reload
```

Verifica en: http://localhost:8000/health

### No aparecen los paquetes

**Solución:**
1. Abre la consola del navegador (F12)
2. Ve a la pestaña "Console"
3. Busca errores en rojo
4. Verifica que el backend responda en http://localhost:8000/paquetes

## Personalización

### Cambiar colores

Edita las variables CSS:

```css
/* Colores principales */
.btn-primary { background-color: #3498db; } /* Azul */
.btn-success { background-color: #27ae60; } /* Verde */
.estado-creado { background-color: #fff3cd; } /* Amarillo */
```

### Cambiar URL del backend

Edita la constante JavaScript:

```javascript
const API_BASE_URL = 'https://mi-backend.com'; // Tu URL
```

##  Estructura del Código

### HTML (`index.html` - 144 líneas)
- Estructura semántica con comentarios
- Formulario de creación con validación
- Buscador con autocompletado
- Grid de paquetes responsive
- Alertas y mensajes de estado
- Loading states

### CSS (`styles.css`)
- Variables CSS para temas
- Diseño responsive con media queries
- Animaciones y transiciones suaves
- Estados visuales (hover, focus, disabled)
- Gradientes modernos
- Sistema de notificaciones toast
- Grid layout para paquetes
- Estilos para sección de validación del backend

### JavaScript (`app.js`)
- Configuración de API con fetch
- CRUD completo de paquetes
- Búsqueda en tiempo real
- Sistema de notificaciones toast con sonido
- Validación de transiciones de estado
- **Función de prueba de backend**: `cambiarEstadoManual()`
- Manejo robusto de errores
- Actualización automática del DOM
- Event listeners optimizados

##  Demostración de Validación del Backend

El frontend incluye una herramienta especial para **demostrar que el backend valida correctamente** las transiciones de estado:

### Cómo Probar

1. **Crea un paquete** (estado: CREADO)
2. En la tarjeta del paquete, verás una sección amarilla con borde punteado
3. **Selecciona cualquier estado** del dropdown
4. Click en **"Intentar Cambio"**
5. El sistema mostrará si el backend **aceptó** o **rechazó** la transición

### Ejemplos de Prueba

** Transición Válida:**
- Estado actual: CREADO
- Seleccionar: EN_TRANSITO
- Resultado:  "Transición válida: CREADO → EN_TRANSITO"

** Transición Inválida (saltar estados):**
- Estado actual: CREADO
- Seleccionar: ENTREGADO
- Resultado:  "Backend rechazó: CREADO → ENTREGADO"

** Transición Inválida (retroceder):**
- Estado actual: EN_TRANSITO
- Seleccionar: CREADO
- Resultado:  "Backend rechazó: EN_TRANSITO → CREADO"

### ¿Por qué es importante?

- **Seguridad**: Las validaciones en el backend no se pueden saltar
- **Consistencia**: Todos los clientes siguen las mismas reglas
- **Confiabilidad**: Los datos siempre mantienen su integridad

 **Documentación completa:** Ver [VALIDACION_BACKEND.md](VALIDACION_BACKEND.md)

##  Recursos

- [MDN Web Docs - Fetch API](https://developer.mozilla.org/es/docs/Web/API/Fetch_API)
- [MDN Web Docs - Async/Await](https://developer.mozilla.org/es/docs/Web/JavaScript/Reference/Statements/async_function)
- [CSS Grid](https://css-tricks.com/snippets/css/complete-guide-grid/)

---

**¡Listo para usar!** Solo abre el archivo y empieza a gestionar paquetes. 

Para más información, consulta el [README principal](../README.md).
