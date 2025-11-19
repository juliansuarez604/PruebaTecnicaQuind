# Investigación: Integración con Servicios Externos

## 1. Apache NiFi

### ¿Qué es y para qué se usa?

Apache NiFi es una herramienta para mover y procesar datos automáticamente entre diferentes sistemas. Funciona para automatizar el flujo de datos entre sistemas de manera visual.

Es como un "cartero inteligente" que:
- Recoge datos de un lugar (base de datos, archivo, API)
- Los transforma si es necesario (cambia formato, filtra, enriquece)
- Los entrega a otro lugar (email, otra base de datos, servicio web)
- Todo esto de forma automática y visual (sin escribir mucho código)

¿Para qué se usa?
1. Conectar sistemas diferentes: Por ejemplo, enviar datos de tu base de datos a un CRM
2. Automatizar notificaciones: Enviar emails o SMS cuando sucede algo importante como un webhook
3. Procesar datos en tiempo real: Como monitorear sensores IoT
4. Sincronizar información: Mantener dos sistemas actualizados automáticamente

Ventajas principales:
- Interfaz visual con bloques que se conectan (como Scratch o Node-RED)
- No necesitas programar todo desde cero
- Si algo falla, reintenta automáticamente
- Puedes ver en tiempo real qué está pasando con tus datos

### ¿Cómo usar NiFi en nuestro proyecto de paquetes?

En nuestro sistema de seguimiento de paquetes, NiFi podria ser como un asistente automático que pueda:

Ejemplo 1: Enviar notificaciones

Base de Datos (paquetes) → NiFi detectaria cambios → Envíaria emails automáticamente


Ejemplo 2: Conectar con otros sistemas

Paquete entregado → NiFi lo detecta → Actualiza sistema de facturación
                                    → Actualiza CRM
                                    → Envía SMS al cliente


¿Por qué usar NiFi aquí?
- La API de paquetes se concentra solo en gestionar paquetes
- NiFi se encarga de todas las integraciones externas
- Si un servicio externo falla, NiFi lo reintenta sin afectar nuestra API
- Es fácil agregar nuevas integraciones sin tocar el código


## 2. Flujo Simple: "Cuando un paquete se entrega, enviar notificación por email"

El Problema a Resolver:
Cuando un paquete cambia a estado "ENTREGADO" en la base de datos, queremos enviar automáticamente un email al destinatario notificándole.

### Flujo Completo


1. API actualiza paquete → estado = ENTREGADO
             ↓
2. Base de Datos guarda el cambio
             ↓
3. NiFi detecta el cambio (revisaria cada 10 segundos)
             ↓
4. NiFi filtra: ¿Es ENTREGADO? → Sí
             ↓
5. NiFi toma los datos del paquete
             ↓
6. NiFi crea el email con esos datos
             ↓
7. NiFi envía el email
             ↓
8. Cliente recibe: "Su paquete #123 ha sido entregado"


### Diagrama Visual Simplificado


┌─────────────────────────────────────────────┐
│         BASE DE DATOS                       │
│   [Paquete #123: ENTREGADO]                │
└──────────────┬──────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────┐
│              NIFI                           │
│                                             │
│   [1] 📊 Revisar BD cada 10 seg            │
│           ↓                                 │
│   [2] 🔍 ¿Es ENTREGADO? → SÍ               │
│           ↓                                 │
│   [3] 📝 Extraer: Nombre, Dirección, ID    │
│           ↓                                 │
│   [4] ✉️  Crear email con template         │
│           ↓                                 │
│   [5] 📧 Enviar por Gmail                  │
│           ↓                                 │
│      ✅ Éxito o 🔄 Reintenta (3x)          │
└──────────────┬──────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────┐
│         CLIENTE                             │
│   📬 "Su paquete ha sido entregado"        │
└─────────────────────────────────────────────┘


### Ventajas de Usar NiFi para Esto

1. Visual: Puedes ver el flujo completo en la pantalla como bloques conectados
2. Sin código: Solo configurar los bloques, no programar todo
3. Automático: Una vez configurado, funciona solo
4. Confiable: Si falla el envío, reintenta automáticamente
5. Flexible: Agregar SMS o notificaciones push es solo conectar más bloques
6. Monitoreo: Ves en tiempo real cuántos emails se enviaron o fallaron



## 3. Alternativa Práctica: Integración Directa con API de Emails

Supongamos que usamos SendGrid:

¿Dónde integrar la API de email en el código?

Opción 1: En el CRUD (backend/app/crud.py)
Justo despues de actualizar el estado del paquete en la base de datos, se agregaria un condicional, de que si el estado del paquete es Entregado, envie el email.

```python
# backend/app/crud.py

async def cambiar_estado_paquete(
    db: Session, 
    paquete_id: int, 
    nuevo_estado: EstadoPaquete
) -> Paquete:
    # ... código de validación ...
    
    # Actualizar el estado
    paquete.estado = nuevo_estado
    db.commit()
    db.refresh(paquete)
    
    #AQUÍ: Enviar notificación si fue entregado
    if nuevo_estado == EstadoPaquete.ENTREGADO:
        await enviar_email_entrega(paquete)
    
    return paquete
```

Ventajas:
- Se ejecuta siempre que cambie el estado (desde cualquier endpoint)
- Lógica de negocio centralizada
-  Fácil de probar

Desventajas:
- La API se bloquea esperando el envío del email
- Si el email falla, la actualización de estado también falla
- Tiempo de respuesta más lento


Opción 2: En el Endpoint (backend/app/main.py)
Luego de llamar al backend para cambiar el estado del paquete, verificar el estado y si es ENTREGADO, enviar el email.

```python
# backend/app/main.py

@app.put("/paquetes/{paquete_id}/estado")
async def cambiar_estado_endpoint(
    paquete_id: int,
    cambio_estado: CambioEstadoRequest,
    db: Session = Depends(get_db)
):
    # Cambiar estado
    paquete = crud.cambiar_estado_paquete(db, paquete_id, cambio_estado.estado)
    
    #AQUÍ: Enviar email después de la respuesta
    if paquete.estado == EstadoPaquete.ENTREGADO:
        background_tasks.add_task(enviar_email_entrega, paquete)
    
    return paquete
```

Ventajas:
-  No bloquea la respuesta (background task)
- Control sobre cuándo enviar

Desventajas:
- Solo funciona desde este endpoint específico
- Si hay otros endpoints que cambian estado, hay que duplicar código


## 4. ¿Qué pasa si la API de Email falla?

### Escenario 1: Si usamos la Opción 1 (en CRUD)
el código está en `crud.py` justo después de actualizar el estado:

```python
paquete.estado = nuevo_estado
db.commit()

# Enviar email aquí
if nuevo_estado == EstadoPaquete.ENTREGADO:
    await enviar_email_entrega(paquete)  # ⚠️ Si esto falla...

return paquete
```

¿Qué pasa si `enviar_email_entrega()` falla?

Sin protección (código malo):
1. Usuario cambia paquete a ENTREGADO
2. Base de datos se actualiza correctamente 
3. Intenta enviar email... pero SendGrid está caído 
4. Python lanza una excepción (error)
5. La API devuelve error 500 al frontend
6. El usuario ve: "Error del servidor"

Resultado: El paquete SÍ se actualizó en la BD (está ENTREGADO), pero el usuario piensa que falló porque recibió un error.

se puede agregar una proteccion, con try-cacht.
Con protección:
```python
paquete.estado = nuevo_estado
db.commit()

if nuevo_estado == EstadoPaquete.ENTREGADO:
    try:
        enviar_email_entrega(paquete)
    except Exception as e:
        # Solo registrar el error, no fallar toda la operación
        print(f"Email falló: {e}")

return paquete  #Siempre retorna, aunque el email falle
```
Resultado: El paquete se actualiza correctamente y el usuario recibe respuesta exitosa, aunque el email no se envió.(se puede informar que todo fue exitoso, pero no se pudo enviar el email. como aviso no como un error directo.)

### Escenario 2: Si usamos la Opción 2 (en Endpoint con Background Task)
En la Opción 2, usamos `background_tasks`:

```python
# Cambiar estado primero
paquete = crud.cambiar_estado_paquete(db, paquete_id, cambio_estado.estado)

# Enviar email en background
if paquete.estado == EstadoPaquete.ENTREGADO:
    background_tasks.add_task(enviar_email_entrega, paquete)

return paquete  # La API responde inmediatamente
```

¿Qué pasa si `enviar_email_entrega()` falla?

1. Usuario cambia paquete a ENTREGADO
2. Base de datos se actualiza correctamente 
3. API agrega tarea de email al background
4. API responde inmediatamente al usuario: "Paquete entregado"
5. En segundo plano, intenta enviar el email
6. Si el email falla... solo se registra en los logs
7. El usuario nunca se entera de que el email falló

Resultado: El usuario tiene buena experiencia (respuesta rápida), pero el email puede perderse si falla y no hay reintentos.

### Solución: Background Tasks con Reintentos 

```python
from fastapi import BackgroundTasks
import time

@app.put("/paquetes/{paquete_id}/estado")
def cambiar_estado_endpoint(
    paquete_id: int,
    cambio_estado: CambioEstadoRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db)
):
    # 1. Actualizar estado inmediatamente
    paquete = crud.cambiar_estado_paquete(db, paquete_id, cambio_estado.estado)
    
    # 2. Enviar email en segundo plano (no bloquea la respuesta)
    if paquete.estado == EstadoPaquete.ENTREGADO:
        background_tasks.add_task(
            enviar_email_con_reintentos,
            paquete.id
        )
    
    # 3. Responder inmediatamente al usuario
    return paquete

def enviar_email_con_reintentos(paquete_id: int):
    """Intenta enviar el email hasta 3 veces"""
    max_intentos = 3
    
    for intento in range(1, max_intentos + 1):
        try:
            paquete = obtener_paquete(paquete_id)
            email_service.enviar_notificacion_entrega(paquete)
            print(f"✅ Email enviado en intento {intento}")
            return  # ✅ Éxito, salir
            
        except Exception as e:
            print(f"⚠️ Intento {intento}/{max_intentos} falló: {e}")
            
            if intento < max_intentos:
                # Esperar antes de reintentar (cada vez más tiempo)
                tiempo_espera = 5 * intento  # 5s, 10s, 15s
                time.sleep(tiempo_espera)
            else:
                # Último intento falló
                print(f"❌ Email falló después de {max_intentos} intentos")
                # Aquí podrías guardar en una tabla de "emails fallidos"
```

¿Cómo funciona?
1. API actualiza el paquete y responde inmediatamente al usuario
2. En paralelo, otra función intenta enviar el email
3. Si falla, espera un poco y reintenta (hasta 3 veces)
4. Si todos los intentos fallan, se registra el error

Ventajas:
- Respuesta rápida al usuario (no espera al email)
- Reintenta automáticamente 3 veces
- Cada reintento espera más tiempo (mejor para fallos temporales)
- Más confiable que solo try-catch

Desventajas:
- Un poco más complejo de implementar
- Si el servidor se reinicia mientras reintenta, se pierde
- Si los 3 intentos fallan, el email se pierde igual

