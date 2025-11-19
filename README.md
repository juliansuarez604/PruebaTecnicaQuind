# Sistema de Seguimiento de Paquetes

Sistema completo de seguimiento de paquetes con API REST y frontend web interactivo.

## Descripción

Aplicación full-stack para gestionar el seguimiento de paquetes de envío, permitiendo crear paquetes, consultar su estado y cambiar su estado siguiendo reglas de transición específicas.

### Características principales

- Creación de paquetes con destinatario y dirección
- Seguimiento de estados (CREADO → EN_TRANSITO → ENTREGADO)
- **Validación de transiciones de estado en el backend**
- **Herramienta de demostración de validaciones** (frontend)
- API REST completamente documentada
- Interfaz web interactiva con búsqueda en tiempo real
- Sistema de notificaciones toast
- Actualización automática en tiempo real

## Arquitectura del Proyecto

```
PruebaTecnicaQuind/
├── backend/              # API REST con FastAPI
│   ├── app/
│   │   ├── main.py      # Endpoints de la API
│   │   ├── models.py    # Modelos de base de datos
│   │   ├── schemas.py   # Validación con Pydantic
│   │   ├── crud.py      # Operaciones de base de datos
│   │   └── database.py  # Configuración SQLAlchemy
│   ├── requirements.txt
│   ├── test_api.py      # Script de pruebas
│   └── README.md        # Documentación del backend
├── frontend/            # Interfaz web con HTML/CSS/JS
│   ├── index.html      # Estructura HTML
│   ├── app.js          # Lógica JavaScript
│   ├── styles.css      # Estilos CSS
│   └── README.md       # Documentación del frontend
├── .gitignore
└── README.md           # Este archivo
```

## Tecnologías

### Backend
- **Python 3.11+**
- **FastAPI** - Framework web moderno y rápido
- **SQLAlchemy** - ORM para base de datos
- **SQLite** - Base de datos ligera
- **Pydantic** - Validación de datos
- **Uvicorn** - Servidor ASGI

### Frontend
- **HTML5** - Estructura
- **CSS3** - Estilos modernos
- **JavaScript (ES6+)** - Lógica de la aplicación
- **Fetch API** - Comunicación con el backend

## Instalación

### Prerrequisitos

- Python 3.11 o superior
- pip (gestor de paquetes de Python)
- Navegador web moderno

### 1. Configurar el Backend

```bash
# Navegar a la carpeta backend
cd backend

# Crear entorno virtual (recomendado)
python -m venv venv

# Activar entorno virtual
# En Windows:
venv\Scripts\activate
# En Linux/Mac:
source venv/bin/activate

# Instalar dependencias
pip install -r requirements.txt
```

### 2. Configurar el Frontend

**No requiere instalación.** Los archivos HTML/CSS/JS funcionan directamente en el navegador.

## Ejecutar el Proyecto

### Iniciar el Backend

```bash
cd backend
python -m uvicorn app.main:app --reload
```

El servidor estará disponible en: **http://localhost:8000**

**Documentación interactiva:**
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

### Iniciar el Frontend

**Opción A - Doble click (más fácil):**
1. Ve a la carpeta `frontend/`
2. Doble click en `index.html`
3. Se abrirá automáticamente en tu navegador

**Opción B - Arrastrar al navegador:**
1. Abre tu navegador (Chrome, Firefox, Edge)
2. Arrastra el archivo `index.html` a la ventana

**Opción C - Servidor local (recomendado):**
```bash
cd frontend
python -m http.server 8080
# Abre: http://localhost:8080
```

La aplicación web estará lista instantáneamente.

## API Endpoints

### Crear Paquete
```http
POST /paquetes
Content-Type: application/json

{
  "nombre_destinatario": "Juan Pérez",
  "direccion": "Calle 123 #45-67, Bogotá"
}
```

### Listar Todos los Paquetes
```http
GET /paquetes
```

### Obtener Paquete Específico
```http
GET /paquetes/{id}
```

### Cambiar Estado
```http
PUT /paquetes/{id}/estado
Content-Type: application/json

{
  "estado": "EN_TRANSITO"
}
```

## Estados del Paquete

Los paquetes siguen un flujo de estados estricto:

```
CREADO → EN_TRANSITO → ENTREGADO
```

### Reglas de Transición

**Permitido:**
- CREADO → EN_TRANSITO
- EN_TRANSITO → ENTREGADO

**NO Permitido:**
- Saltar estados (CREADO → ENTREGADO)
- Retroceder estados (EN_TRANSITO → CREADO)
- Modificar paquetes ENTREGADOS

## Pruebas

### Probar el Backend

Ejecuta el script de pruebas automáticas:

```bash
cd backend
python test_api.py
```

Este script prueba:
- Creación de paquetes
- Listado y consulta
- Transiciones válidas de estado
- Validación de transiciones inválidas
- Manejo de errores

### Probar con Swagger

1. Abre http://localhost:8000/docs
2. Usa la interfaz interactiva para probar cada endpoint
3. Los schemas de validación están documentados automáticamente

## Base de Datos

### Modelo de Datos: Paquete

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `id` | Integer | ID único (auto-incremental) |
| `nombre_destinatario` | String | Nombre del destinatario |
| `direccion` | String | Dirección de entrega |
| `estado` | Enum | Estado actual (CREADO/EN_TRANSITO/ENTREGADO) |
| `fecha_creacion` | DateTime | Fecha y hora de creación (automática) |

La base de datos SQLite (`paquetes.db`) se crea automáticamente al iniciar el backend por primera vez.

## Desarrollo

### Estructura del Código

- **backend/app/models.py**: Define el modelo `Paquete` y el enum `EstadoPaquete`
- **backend/app/schemas.py**: Schemas Pydantic para validación de entrada/salida
- **backend/app/crud.py**: Lógica de negocio y validaciones
- **backend/app/main.py**: Definición de endpoints y configuración de la API
- **frontend/app.js**: Lógica JavaScript de la interfaz
- **frontend/styles.css**: Estilos de la interfaz

## Demostración de Validación del Backend

El frontend incluye una **herramienta especial** para demostrar que el backend valida correctamente las transiciones de estado:

- En cada tarjeta de paquete hay un selector que permite intentar cambiar a cualquier estado
- El frontend **NO valida** - envía cualquier transición al backend
- El backend **SÍ valida** - rechaza las transiciones inválidas
- Esto demuestra que las reglas de negocio están protegidas en el servidor

**Pruébalo:**
1. Crea un paquete (estado: CREADO)
2. Usa el selector "Probar Validación del Backend"
3. Intenta cambiar a ENTREGADO (saltando EN_TRANSITO)
4. El backend rechazará la transición 

 Ver documentación completa: [frontend/VALIDACION_BACKEND.md](frontend/VALIDACION_BACKEND.md)

## Notas Importantes

- No se requiere autenticación (proyecto de prueba)
- CORS está habilitado para todas las orígenes
- **Las validaciones de negocio están en el backend** (no en el frontend)
- SQLite es apropiado para desarrollo, considera PostgreSQL para producción
- La base de datos se puede resetear eliminando `paquetes.db`

## Solución de Problemas

### El servidor no inicia
```bash
# Verificar que Python esté instalado
python --version

# Verificar que las dependencias estén instaladas
pip list
```

### Error de conexión entre frontend y backend
- Asegúrate de que el backend esté ejecutándose en http://localhost:8000
- Verifica la configuración en `frontend/app.js` (línea 5: `API_BASE_URL`)

### La base de datos no se crea
- Verifica permisos de escritura en la carpeta `backend/`
- Revisa los logs del servidor para errores

## Documentación Adicional

- [Documentación del Backend](./backend/README.md)
- [Documentación del Frontend](./frontend/README.md)
- [Instrucciones de Ejecución](./INSTRUCCIONES_EJECUCION.md)
- [Arquitectura del Código](./ARQUITECTURA_CODIGO.md)
- [Documentación de FastAPI](https://fastapi.tiangolo.com/)
- [MDN Web Docs](https://developer.mozilla.org/es/)

## Autor
Julian Suarez
Desarrollo realizado como prueba técnica para Quind.

## Licencia

Este proyecto es de código abierto para fines educativos.

---

**¿Necesitas ayuda?** Consulta la documentación interactiva en http://localhost:8000/docs
