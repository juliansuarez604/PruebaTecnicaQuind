# Instrucciones de Ejecución

Guía paso a paso para ejecutar el Sistema de Seguimiento de Paquetes.

## Prerrequisitos

Antes de empezar, asegúrate de tener instalado:

- **Python 3.11+** - [Descargar](https://www.python.org/downloads/)
- **pip** (incluido con Python)
- **Navegador web moderno** (Chrome, Firefox, Edge, Safari)

Verifica las instalaciones:
```bash
python --version
pip --version
```

---

## Ejecución Rápida (Recomendada)

### Paso 1: Ejecutar el Backend

Abre una terminal y ejecuta:

```bash
# Navegar a la carpeta backend
cd backend

# Instalar dependencias (solo la primera vez)
pip install -r requirements.txt

# Ejecutar el servidor
python -m uvicorn app.main:app --reload
```

**Backend listo en:** http://localhost:8000  
**Documentación:** http://localhost:8000/docs

### Paso 2: Abrir el Frontend

**NO necesitas otra terminal ni instalar nada.**

1. Ve a la carpeta `frontend/`
2. **Doble click** en el archivo `index.html`
3. Se abrirá automáticamente en tu navegador

**O arrastra el archivo al navegador:**
- Abre Chrome, Firefox, Edge, o cualquier navegador
- Arrastra `index.html` a la ventana del navegador

**O inicia un servidor local:**
```bash
cd frontend
python -m http.server 8080
# Abre: http://localhost:8080
```

**Frontend listo!** Funciona directamente desde el archivo.

### Paso 3: Usar la Aplicación

1. Ya tienes la interfaz abierta en el navegador
2. Verás el formulario para crear paquetes
3. ¡Empieza a crear paquetes!

---

## Ejecución Detallada

### Backend

#### 1. Crear entorno virtual (recomendado)

```bash
cd backend
python -m venv venv
```

#### 2. Activar entorno virtual

**En Windows:**
```bash
venv\Scripts\activate
```

**En Linux/Mac:**
```bash
source venv/bin/activate
```

#### 3. Instalar dependencias

```bash
pip install -r requirements.txt
```

#### 4. Ejecutar servidor

```bash
python -m uvicorn app.main:app --reload
```

**Salida esperada:**
```
INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
INFO:     Started reloader process
INFO:     Started server process
INFO:     Waiting for application startup.
INFO:     Application startup complete.
```

```bash
# En otra terminal
python test_api.py
```

### Frontend

#### 1. Abrir en navegador

**Método 1 - Doble click:**
```bash
# Ve a la carpeta frontend y doble click en:
index.html
```

**Método 2 - Línea de comandos:**

**Windows:**
```bash
cd frontend
start index.html
```

**Mac:**
```bash
cd frontend
open index.html
```

**Linux:**
```bash
cd frontend
xdg-open index.html
```

**Método 3 - Servidor local (recomendado):**
```bash
cd frontend
python -m http.server 8080
# Abre: http://localhost:8080
```

---

