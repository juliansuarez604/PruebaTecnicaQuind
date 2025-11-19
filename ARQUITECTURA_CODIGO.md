# Arquitectura y Organización del Código

Este documento describe la estructura, organización y decisiones de diseño del sistema de seguimiento de paquetes.

## Estructura del Proyecto

```
PruebaTecnicaQuind/
├── backend/                      # Backend - API REST
│   ├── app/
│   │   ├── __init__.py          # Marca el directorio como paquete Python
│   │   ├── main.py              # Punto de entrada, endpoints de la API
│   │   ├── database.py          # Configuración de SQLAlchemy y BD
│   │   ├── models.py            # Modelos ORM (tablas de BD)
│   │   ├── schemas.py           # Esquemas Pydantic (validación)
│   │   └── crud.py              # Lógica de negocio y acceso a datos
│   ├── requirements.txt         # Dependencias de Python
│   ├── test_api.py              # Script de pruebas de la API
│   └── README.md                # Documentación del backend
│
├── frontend/                     # Frontend - Vanilla JS
│   ├── index.html               # Estructura HTML de la aplicación
│   ├── styles.css               # Estilos CSS (diseño responsivo)
│   ├── app.js                   # Lógica JavaScript (API calls, UI)
│   └── README.md                # Documentación del frontend
│
├── README.md                     # Documentación principal
├── INSTRUCCIONES_EJECUCION.md   # Guía paso a paso para ejecutar
├── ARQUITECTURA_CODIGO.md       # Este archivo
└── .gitignore                   # Archivos ignorados por Git
```

---

## Backend - Arquitectura

### Patrón de Diseño: **Arquitectura en Capas**

El backend sigue una arquitectura en capas que separa responsabilidades:

```
┌─────────────────────┐
│   API Layer         │  main.py - Endpoints REST, validación de requests
│   (FastAPI)         │
├─────────────────────┤
│   Schema Layer      │  schemas.py - Validación con Pydantic
│   (Pydantic)        │
├─────────────────────┤
│   Business Logic    │  crud.py - Lógica de negocio, validaciones
│   Layer             │
├─────────────────────┤
│   Data Access       │  models.py - ORM models
│   Layer (ORM)       │
├─────────────────────┤
│   Database          │  database.py - Configuración SQLAlchemy
│   Configuration     │
└─────────────────────┘
```

### Archivos del Backend

#### 1. `main.py` - Punto de Entrada y API REST
**Responsabilidad:** Definir los endpoints y manejar las peticiones HTTP.

**Estructura:**
```python
- Configuración de FastAPI
- Middleware CORS
- 5 Endpoints REST:
  * GET  /              → Información de la API
  * POST /paquetes      → Crear paquete
  * GET  /paquetes      → Listar todos los paquetes
  * GET  /paquetes/{id} → Obtener un paquete específico
  * PUT  /paquetes/{id}/estado → Cambiar estado
```

**Principios aplicados:**
- Separación de responsabilidades (delega lógica a `crud.py`)
- Inyección de dependencias (`Depends(get_db)`)
- Manejo de excepciones con HTTP status codes apropiados

---

#### 2. `models.py` - Modelos ORM
**Responsabilidad:** Definir la estructura de las tablas en la base de datos.

**Componentes:**
- `EstadoPaquete`: Enum con los estados posibles (CREADO, EN_TRANSITO, ENTREGADO)
- `Paquete`: Modelo SQLAlchemy que representa la tabla `paquetes`

**Campos del Paquete:**
```python
- id: Integer (PK, auto-incremental)
- nombre_destinatario: String (no nulo, indexado)
- direccion: String (no nulo)
- estado: Enum (default: CREADO)
- fecha_creacion: DateTime (default: timestamp actual)
```

---

#### 3. `schemas.py` - Validación de Datos
**Responsabilidad:** Validar y serializar datos de entrada/salida con Pydantic.

**Esquemas:**
- `PaqueteBase`: Campos comunes (nombre, dirección)
- `PaqueteCreate`: Para crear paquetes (hereda de Base)
- `PaqueteEstadoUpdate`: Para cambiar estado
- `PaqueteResponse`: Respuesta completa con todos los campos
- `ErrorResponse`: Formato estándar de errores

**Ventajas:**
- Validación automática de tipos
- Documentación automática en Swagger UI
- Conversión automática JSON ↔ Python objects

---

#### 4. `crud.py` - Lógica de Negocio
**Responsabilidad:** Implementar operaciones CRUD y reglas de negocio.

**Funciones:**
- `get_paquete(db, id)`: Obtener un paquete por ID
- `get_paquetes(db)`: Listar todos los paquetes
- `create_paquete(db, datos)`: Crear un nuevo paquete
- `update_paquete_estado(db, id, nuevo_estado)`: Cambiar estado con validaciones

**Lógica de Validación de Estados:**
```python
TRANSICIONES_VALIDAS = {
    "CREADO": ["EN_TRANSITO"],
    "EN_TRANSITO": ["ENTREGADO"],
    "ENTREGADO": []  # Estado final
}
```

**Reglas implementadas:**
1. No se puede saltar estados (CREADO → ENTREGADO)
2. No se puede retroceder (ENTREGADO → CREADO)
3. Desde ENTREGADO no hay transiciones posibles

---

#### 5. `database.py` - Configuración de Base de Datos
**Responsabilidad:** Configurar SQLAlchemy y la conexión a la BD.

**Componentes:**
- `engine`: Motor de SQLAlchemy para SQLite
- `SessionLocal`: Fábrica de sesiones de BD
- `Base`: Clase base para modelos ORM
- `get_db()`: Generador para inyección de dependencias

**Base de Datos:** SQLite (`paquetes.db`)
- Ligera y sin configuración
- Archivo local, ideal para desarrollo/pruebas
- Fácil de migrar a PostgreSQL si se necesita

---

## Frontend - Arquitectura

### Patrón de Diseño: **MV* (Model-View-Whatever)**

El frontend usa Vanilla JavaScript con una organización modular por responsabilidades.

### Archivos del Frontend

#### 1. `index.html` - Estructura
**Responsabilidad:** Define la estructura semántica de la interfaz.

**Secciones principales:**
```html
- <header>: Título y subtítulo
- <main>:
  * Alerta de error de conexión
  * Formulario de creación
  * Indicador de carga
  * Lista de paquetes (con buscador)
- <footer>: Información de la app
```

**Características:**
- HTML semántico
- Atributos de accesibilidad (required, labels, etc.)
- Meta tags para SEO

---

#### 2. `styles.css` - Presentación
**Responsabilidad:** Estilos visuales y diseño responsivo.

**Organización por secciones:**
```css
1. Reset y configuración base
2. Header
3. Contenedor principal
4. Alertas y mensajes
5. Indicador de carga (spinner animado)
6. Formulario de creación
7. Lista de paquetes (grid layout)
8. Sistema de búsqueda
9. Footer
10. Notificaciones Toast
11. Sección de validación del backend 
12. Diseño responsivo (media queries)
```

**Características del diseño:**
- Gradientes modernos (#667eea → #764ba2)
- Diseño responsivo (desktop first)
- Animaciones suaves (transitions, keyframes)
- Sistema de colores semántico (success, error, warning, info)
- Cards con sombras y hover effects

---

#### 3. `app.js` - Lógica de la Aplicación
**Responsabilidad:** Lógica de negocio del frontend y comunicación con la API.

**Organización por secciones:**

```javascript
1. CONFIGURACIÓN Y CONSTANTES
   - API_BASE_URL
   - ESTADOS (enum)
   - TRANSICIONES (mapa de estados válidos)

2. SISTEMA DE NOTIFICACIONES TOAST
   - crearContenedorToast()
   - mostrarToast(mensaje, tipo, duración)
   - cerrarToast(toast)

3. INICIALIZACIÓN DE LA APLICACIÓN
   - inicializarApp()
   - configurarFormulario()
   - configurarBuscador()

4. GESTIÓN DE PAQUETES - CREAR
   - handleSubmitForm(e)

5. GESTIÓN DE PAQUETES - CARGAR Y LISTAR
   - cargarPaquetes()
   - renderizarPaquetes(filtrados)

6. RENDERIZADO DE UI
   - crearPaqueteCard(paquete)

7. GESTIÓN DE PAQUETES - CAMBIAR ESTADO
   - cambiarEstadoPaquete(id, nuevoEstado)
   - cambiarEstadoManual(id) 

8. SISTEMA DE BÚSQUEDA
   - handleSearch(e)
   - limpiarBusqueda()

9. UTILIDADES Y HELPERS
   - formatearFecha(iso)
   - getEstadoClass(estado)
   - getEstadoEmoji(estado)
   - getTextoBoton(estado)

10. MANEJO DE MENSAJES Y FEEDBACK
    - mostrarErrorFormulario(msg)
    - mostrarExitoFormulario()
    - limpiarFormulario()
    - mostrarErrorConexion(msg)
    - mostrarErrorLista(msg)
    - mostrarNotificacionBienvenida()
```

**Principios aplicados:**
- Separación de responsabilidades (funciones single-purpose)
- Código autodocumentado con JSDoc comments
- Async/await para operaciones asíncronas
- Manejo robusto de errores
- DRY (Don't Repeat Yourself)

---

## Flujo de Datos

### Flujo Completo: Crear Paquete

```
┌─────────────┐
│   Usuario   │
└──────┬──────┘
       │ 1. Llena formulario y envía
       ▼
┌─────────────────────────────┐
│  Frontend (app.js)          │
│  handleSubmitForm()         │
│  - Valida inputs            │
│  - Muestra loading          │
└──────┬──────────────────────┘
       │ 2. POST /paquetes (JSON)
       ▼
┌─────────────────────────────┐
│  Backend (main.py)          │
│  Endpoint POST /paquetes    │
│  - Valida con Pydantic      │
└──────┬──────────────────────┘
       │ 3. Llama a CRUD
       ▼
┌─────────────────────────────┐
│  Backend (crud.py)          │
│  create_paquete()           │
│  - Crea objeto Paquete      │
│  - Guarda en BD             │
└──────┬──────────────────────┘
       │ 4. Retorna paquete creado
       ▼
┌─────────────────────────────┐
│  Backend (main.py)          │
│  - Serializa con schema     │
│  - HTTP 201 + JSON          │
└──────┬──────────────────────┘
       │ 5. Respuesta JSON
       ▼
┌─────────────────────────────┐
│  Frontend (app.js)          │
│  - Muestra toast de éxito   │
│  - Recarga lista            │
│  - Limpia formulario        │
└──────┬──────────────────────┘
       │ 6. UI actualizada
       ▼
┌─────────────┐
│   Usuario   │ ✓ Paquete creado
└─────────────┘
```

### Flujo: Cambiar Estado (Normal)

```
Usuario hace clic en botón
        ↓
Frontend: cambiarEstadoPaquete()
        ↓
PUT /paquetes/{id}/estado
        ↓
Backend: Valida transición en crud.py
        ├─ ✓ Válida → Actualiza BD → HTTP 200
        └─ ✗ Inválida → HTTP 400 + mensaje error
        ↓
Frontend: 
  - Toast de éxito/error
  - Recarga lista de paquetes
```

### Flujo: Demostración de Validación del Backend  

Esta funcionalidad permite **probar que el backend valida correctamente** las transiciones, intentando cualquier cambio de estado.

```
┌─────────────┐
│   Usuario   │
└──────┬──────┘
       │ 1. Selecciona cualquier estado del dropdown
       │    (ej: CREADO → ENTREGADO, saltando EN_TRANSITO)
       ▼
┌─────────────────────────────┐
│  Frontend (app.js)          │
│  cambiarEstadoManual()      │
│  - Lee estado seleccionado  │
│  - NO valida (intencional)  │
│  - Envía petición al backend│
└──────┬──────────────────────┘
       │ 2. PUT /paquetes/{id}/estado
       │    { "estado": "ENTREGADO" }
       ▼
┌─────────────────────────────┐
│  Backend (main.py)          │
│  Endpoint PUT /estado       │
└──────┬──────────────────────┘
       │ 3. Llama a CRUD
       ▼
┌─────────────────────────────┐
│  Backend (crud.py)          │
│  cambiar_estado_paquete()   │
│                             │
│     VALIDACIONES:           │
│  1. ¿Mismo estado?          │
│  2. ¿Transición válida?     │
│  3. ¿Estado final?          │
└──────┬──────────────────────┘
       │
       ├───  SI ES VÁLIDA
       │    │ 4a. Actualiza BD
       │    │ 5a. HTTP 200 + JSON
       │    ▼
       │  ┌─────────────────────────────┐
       │  │  Frontend (app.js)          │
       │  │  - Toast verde: " Válida" │
       │  │  - Recarga paquetes         │
       │  └─────────────────────────────┘
       │
       └───  SI ES INVÁLIDA
            │ 4b. Rechaza operación
            │ 5b. HTTP 400 + detail
            ▼
          ┌─────────────────────────────┐
          │  Frontend (app.js)          │
          │  - Toast rojo: " Backend  │
          │    rechazó: CREADO →        │
          │    ENTREGADO"               │
          │  - Muestra mensaje de error │
          └─────────────────────────────┘
```

**Propósito:**
- Demostrar que las validaciones están en el **backend**, no en el frontend
- Probar transiciones inválidas: saltar estados, retroceder, mismo estado
- Mostrar que el backend protege la integridad de los datos

**Casos de prueba sugeridos:**
1.  CREADO → EN_TRANSITO (válido)
2.  CREADO → ENTREGADO (inválido - salta estado)
3.  EN_TRANSITO → CREADO (inválido - retrocede)
4.  CREADO → CREADO (inválido - mismo estado)
5.  ENTREGADO → cualquiera (inválido - estado final)

---

## Pruebas

### `backend/test_api.py`

Script de pruebas que valida todos los endpoints y reglas de negocio:

**Pruebas incluidas:**
1. Servidor funcionando (GET /)
2. Crear paquete (POST /paquetes)
3. Listar paquetes (GET /paquetes)
4. Obtener paquete específico (GET /paquetes/{id})
5. Cambiar estado a EN_TRANSITO (PUT)
6. Cambiar estado a ENTREGADO (PUT)
7. Validación: No retroceder estados (debe fallar)
8. Validación: No saltar estados (debe fallar)

**Ejecución:**
```bash
cd backend
python test_api.py
```

---

## Decisiones de Diseño

### ¿Por qué FastAPI?
- Documentación automática (Swagger UI en `/docs`)
- Validación automática con Pydantic
- Alto rendimiento (asíncrono)
- Tipado moderno de Python

### ¿Por qué Vanilla JavaScript?
- Sin dependencias (no requiere Node.js)
- Código más simple y directo
- Ideal para aplicaciones pequeñas
- Demuestra conocimiento fundamental de JS

### ¿Por qué SQLite?
- Cero configuración
- Perfecto para desarrollo y pruebas
- Fácil de migrar a PostgreSQL/MySQL en producción

### ¿Por qué separar en múltiples archivos?
- Mantenibilidad: cada archivo tiene una responsabilidad clara
- Escalabilidad: fácil agregar nuevas funcionalidades
- Testabilidad: se pueden probar módulos independientemente
- Profesionalidad: estructura estándar de la industria

---

## Convenciones de Código

### Backend (Python)
- **Estilo:** PEP 8
- **Nombres:** snake_case para funciones y variables
- **Docstrings:** Para todas las funciones y clases
- **Type hints:** Donde sea posible

### Frontend (JavaScript)
- **Estilo:** Airbnb-style
- **Nombres:** camelCase para funciones y variables
- **Comentarios:** JSDoc para funciones principales
- **Organización:** Agrupación por funcionalidad

### CSS
- **Metodología:** BEM-like (Block Element Modifier)
- **Nombres:** kebab-case
- **Organización:** Secciones claramente delimitadas

---

## Posibles Mejoras Futuras

### Backend
- [ ] Autenticación JWT
- [ ] Paginación en listado de paquetes
- [ ] Filtros avanzados (por estado, fecha, etc.)
- [ ] Historial de cambios de estado
- [ ] Notificaciones por email
- [ ] Tests unitarios con pytest
- [ ] Caché con Redis

### Frontend
- [ ] Modo oscuro
- [ ] Filtros avanzados
- [ ] Exportar lista a CSV/PDF
- [ ] Gráficos de estadísticas
- [ ] Notificaciones en tiempo real (WebSockets)
- [ ] PWA (Progressive Web App)
- [ ] Internacionalización (i18n)

---

## Recursos Adicionales

- **FastAPI Docs:** https://fastapi.tiangolo.com/
- **SQLAlchemy Docs:** https://docs.sqlalchemy.org/
- **Pydantic Docs:** https://docs.pydantic.dev/
- **MDN Web Docs (JS):** https://developer.mozilla.org/

---

**Desarrollado para Prueba Técnica - Quind**  
*Sistema de Seguimiento de Paquetes v1.0*

