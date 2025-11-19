# Backend - API REST

API REST desarrollada con FastAPI para el sistema de seguimiento de paquetes.

## Inicio Rápido

### Instalación

```bash
# Crear y activar entorno virtual
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate  # Linux/Mac

# Instalar dependencias
pip install -r requirements.txt
```

### Ejecutar

```bash
uvicorn app.main:app --reload
```

**Servidor**: http://localhost:8000  
**Documentación**: http://localhost:8000/docs

## Estructura

```
backend/
├── app/
│   ├── main.py         # Endpoints y configuración
│   ├── models.py       # Modelo Paquete + Estados
│   ├── schemas.py      # Validación Pydantic
│   ├── crud.py         # Lógica de negocio
│   └── database.py     # Configuración SQLAlchemy
├── requirements.txt    # Dependencias
├── test_api.py        # Script de pruebas
└── paquetes.db        # Base de datos (se crea automáticamente)
```

## Endpoints

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `POST` | `/paquetes` | Crear nuevo paquete |
| `GET` | `/paquetes` | Listar todos los paquetes |
| `GET` | `/paquetes/{id}` | Obtener paquete específico |
| `PUT` | `/paquetes/{id}/estado` | Cambiar estado del paquete |

## Pruebas

Ejecuta el script de pruebas completo:

```bash
python test_api.py
```

Esto probará:
- Creación de paquetes
- Consultas (listado e individual)
- Transiciones de estado válidas
- Validaciones de transiciones inválidas

## Validación de Estados

**Transiciones válidas:**
```
CREADO → EN_TRANSITO → ENTREGADO
```

La lógica de validación está implementada en `app/crud.py`:
- Solo permite avanzar al siguiente estado
- No permite saltar estados
- No permite retroceder
- No permite modificar paquetes ENTREGADOS

## Base de Datos

SQLite con SQLAlchemy ORM.

**Modelo Paquete:**
```python
- id: Integer (PK, auto-increment)
- nombre_destinatario: String
- direccion: String
- estado: Enum(EstadoPaquete)
- fecha_creacion: DateTime (default: now)
```

**Archivo**: `paquetes.db` (creado automáticamente)

##  Tecnologías

- **FastAPI 0.104.1** - Framework web
- **SQLAlchemy 2.0.23** - ORM
- **Pydantic 2.5.0** - Validación de datos
- **Uvicorn 0.24.0** - Servidor ASGI

##  Notas

- CORS habilitado para todos los orígenes
- Sin autenticación (proyecto de prueba)
- Documentación automática con Swagger/OpenAPI
- Hot-reload activado en modo desarrollo

Para más información, consulta el [README principal](../README.md).
