/**
 * ========================================
 * SISTEMA DE SEGUIMIENTO DE PAQUETES
 * Frontend - JavaScript Vanilla
 * ========================================
 * 
 * Aplicación para gestionar el seguimiento de paquetes de envío.
 * Conecta con la API REST en http://localhost:8000
 * 
 * @author Tu Nombre
 * @version 1.0.0
 */

// ==========================================
// CONFIGURACIÓN Y CONSTANTES
// ==========================================

/**
 * URL base de la API REST
 * @constant {string}
 */
const API_BASE_URL = 'http://localhost:8000';

/**
 * Estados posibles de un paquete
 * @enum {string}
 */
const ESTADOS = {
    CREADO: 'CREADO',
    EN_TRANSITO: 'EN_TRANSITO',
    ENTREGADO: 'ENTREGADO'
};

/**
 * Transiciones válidas entre estados
 * Define qué estado puede seguir a cada estado actual
 * @constant {Object}
 */
const TRANSICIONES = {
    CREADO: ESTADOS.EN_TRANSITO,
    EN_TRANSITO: ESTADOS.ENTREGADO,
    ENTREGADO: null  // Estado final, no hay transiciones
};

/**
 * Almacén global de paquetes
 * @type {Array<Object>}
 */
let paquetes = [];


// ==========================================
// SISTEMA DE NOTIFICACIONES TOAST
// ==========================================

/**
 * Crea el contenedor de notificaciones toast
 */
function crearContenedorToast() {
    if (!document.getElementById('toast-container')) {
        const container = document.createElement('div');
        container.id = 'toast-container';
        container.className = 'toast-container';
        document.body.appendChild(container);
    }
}

/**
 * Muestra una notificación toast
 * @param {string} mensaje - Mensaje a mostrar
 * @param {string} tipo - Tipo de notificación: 'success', 'error', 'info', 'warning'
 * @param {number} duracion - Duración en milisegundos (default: 4000)
 */
function mostrarToast(mensaje, tipo = 'info', duracion = 4000) {
    crearContenedorToast();
    
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast toast-${tipo} toast-show`;
    
    // Iconos según el tipo
    const iconos = {
        success: '✅',
        error: '❌',
        warning: '⚠️',
        info: 'ℹ️'
    };
    
    toast.innerHTML = `
        <span class="toast-icon">${iconos[tipo] || iconos.info}</span>
        <span class="toast-message">${mensaje}</span>
        <button class="toast-close" onclick="cerrarToast(this)">×</button>
    `;
    
    container.appendChild(toast);
    
    // Animar entrada
    setTimeout(() => {
        toast.classList.add('toast-visible');
    }, 10);
    
    // Auto-cerrar
    setTimeout(() => {
        cerrarToast(toast);
    }, duracion);
    
    // Agregar sonido de notificación (opcional)
    try {
        // Un pequeño beep usando Web Audio API
        if (tipo === 'success' || tipo === 'error') {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.value = tipo === 'success' ? 800 : 400;
            oscillator.type = 'sine';
            
            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.1);
        }
    } catch (e) {
        // Ignorar errores de audio
    }
}

/**
 * Cierra una notificación toast
 * @param {HTMLElement|Event} elemento - Elemento toast o botón que disparó el evento
 */
function cerrarToast(elemento) {
    const toast = elemento.closest ? elemento.closest('.toast') : elemento;
    if (toast) {
        toast.classList.remove('toast-visible');
        setTimeout(() => {
            toast.remove();
        }, 300);
    }
}

// ==========================================
// INICIALIZACIÓN DE LA APLICACIÓN
// ==========================================

/**
 * Punto de entrada principal
 * Se ejecuta cuando el DOM está completamente cargado
 */
document.addEventListener('DOMContentLoaded', () => {
    inicializarApp();
    crearContenedorToast();
});

/**
 * Inicializa la aplicación y configura todos los event listeners
 */
function inicializarApp() {
    configurarFormulario();
    configurarBuscador();
    cargarPaquetes();
    mostrarNotificacionBienvenida();
}

/**
 * Configura el formulario de creación de paquetes
 */
function configurarFormulario() {
    const form = document.getElementById('paqueteForm');
    form.addEventListener('submit', handleSubmitForm);
}

/**
 * Configura el sistema de búsqueda
 */
function configurarBuscador() {
    const searchInput = document.getElementById('searchInput');
    const clearSearch = document.getElementById('clearSearch');
    
    searchInput.addEventListener('input', handleSearch);
    clearSearch.addEventListener('click', limpiarBusqueda);
}


// ==========================================
// GESTIÓN DE PAQUETES - CREAR
// ==========================================

/**
 * Maneja el envío del formulario de creación de paquetes
 * @param {Event} e - Evento de submit del formulario
 */
async function handleSubmitForm(e) {
    e.preventDefault();

    // Obtener valores
    const nombreDestinatario = document.getElementById('nombreDestinatario').value.trim();
    const direccion = document.getElementById('direccion').value.trim();

    // Validaciones
    if (!nombreDestinatario) {
        mostrarErrorFormulario('El nombre del destinatario es obligatorio');
        return;
    }

    if (!direccion) {
        mostrarErrorFormulario('La dirección es obligatoria');
        return;
    }

    // Deshabilitar botón
    const btnCrear = document.getElementById('btnCrear');
    btnCrear.disabled = true;
    btnCrear.textContent = 'Creando...';

    try {
        // Crear paquete
        const paqueteData = {
            nombre_destinatario: nombreDestinatario,
            direccion: direccion
        };

        const response = await fetch(`${API_BASE_URL}/paquetes`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(paqueteData)
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'Error al crear el paquete');
        }

        // Éxito
        const paqueteCreado = await response.json();
        mostrarToast(
            `¡Paquete #${paqueteCreado.id} creado exitosamente! 📦`,
            'success',
            5000
        );
        mostrarExitoFormulario();
        limpiarFormulario();
        await cargarPaquetes(); // Refrescar lista

    } catch (error) {
        mostrarToast(error.message, 'error', 5000);
        mostrarErrorFormulario(error.message);
    } finally {
        btnCrear.disabled = false;
        btnCrear.textContent = 'Crear Paquete';
    }
}

// ==========================================
// GESTIÓN DE PAQUETES - CARGAR Y LISTAR
// ==========================================

/**
 * Carga todos los paquetes desde la API
 * Actualiza la variable global 'paquetes' y renderiza la lista
 */
async function cargarPaquetes() {
    const loadingContainer = document.getElementById('loadingContainer');
    const paqueteListContainer = document.getElementById('paqueteListContainer');
    const alertError = document.getElementById('alertError');

    // Mostrar loading
    loadingContainer.style.display = 'flex';
    paqueteListContainer.style.display = 'none';
    alertError.style.display = 'none';

    try {
        const response = await fetch(`${API_BASE_URL}/paquetes`);

        if (!response.ok) {
            throw new Error('No se pudo conectar con el servidor');
        }

        paquetes = await response.json();
        renderizarPaquetes();

    } catch (error) {
        mostrarErrorConexion(error.message);
    } finally {
        loadingContainer.style.display = 'none';
        paqueteListContainer.style.display = 'block';
    }
}

/**
 * Renderiza la lista de paquetes en el DOM
 * Maneja diferentes estados: lista vacía, sin resultados de búsqueda, lista con datos
 * @param {Array|null} paquetesParaMostrar - Paquetes a mostrar (null = mostrar todos)
 */
function renderizarPaquetes(paquetesParaMostrar = null) {
    const grid = document.getElementById('paquetesGrid');
    const listaVacia = document.getElementById('listaVacia');
    const sinResultados = document.getElementById('sinResultados');
    const paqueteCount = document.getElementById('paqueteCount');
    const searchInput = document.getElementById('searchInput');

    // Determinar qué paquetes mostrar
    const paquetesAMostrar = paquetesParaMostrar !== null ? paquetesParaMostrar : paquetes;
    const hayBusqueda = searchInput && searchInput.value.trim() !== '';

    // Actualizar contador (siempre muestra el total)
    paqueteCount.textContent = paquetes.length;

    // Limpiar grid
    grid.innerHTML = '';

    // Ocultar mensajes
    listaVacia.style.display = 'none';
    sinResultados.style.display = 'none';

    if (paquetes.length === 0) {
        // No hay paquetes en el sistema
        listaVacia.style.display = 'block';
        grid.style.display = 'none';
        return;
    }

    if (paquetesAMostrar.length === 0 && hayBusqueda) {
        // Hay paquetes pero la búsqueda no encontró nada
        sinResultados.style.display = 'block';
        grid.style.display = 'none';
        return;
    }

    grid.style.display = 'grid';

    // Crear cards para cada paquete
    paquetesAMostrar.forEach(paquete => {
        const card = crearPaqueteCard(paquete);
        grid.appendChild(card);
    });
}

// ==========================================
// RENDERIZADO DE UI
// ==========================================

/**
 * Crea el HTML de una tarjeta de paquete
 * @param {Object} paquete - Datos del paquete
 * @param {number} paquete.id - ID del paquete
 * @param {string} paquete.nombre_destinatario - Nombre del destinatario
 * @param {string} paquete.direccion - Dirección de entrega
 * @param {string} paquete.estado - Estado actual del paquete
 * @param {string} paquete.fecha_creacion - Fecha de creación en formato ISO
 * @returns {HTMLElement} Elemento DOM de la tarjeta
 */
function crearPaqueteCard(paquete) {
    const card = document.createElement('div');
    card.className = 'paquete-card';

    const siguienteEstado = TRANSICIONES[paquete.estado];
    const estadoClass = getEstadoClass(paquete.estado);
    const estadoEmoji = getEstadoEmoji(paquete.estado);
    const fechaFormateada = formatearFecha(paquete.fecha_creacion);
    const textoBoton = getTextoBoton(paquete.estado);

    card.innerHTML = `
        <div class="paquete-header">
            <div class="paquete-id">ID: #${paquete.id}</div>
            <div class="paquete-estado ${estadoClass}">
                ${estadoEmoji} ${paquete.estado.replace('_', ' ')}
            </div>
        </div>

        <div class="paquete-body">
            <div class="paquete-info">
                <strong>👤 Destinatario:</strong>
                <span>${paquete.nombre_destinatario}</span>
            </div>

            <div class="paquete-info">
                <strong>📍 Dirección:</strong>
                <span>${paquete.direccion}</span>
            </div>

            <div class="paquete-info">
                <strong>📅 Creado:</strong>
                <span>${fechaFormateada}</span>
            </div>
        </div>

        <div class="paquete-footer">
            <button
                class="btn ${siguienteEstado ? 'btn-success' : 'btn-disabled'}"
                onclick="cambiarEstadoPaquete(${paquete.id}, '${siguienteEstado}')"
                ${!siguienteEstado ? 'disabled' : ''}
                id="btn-${paquete.id}"
            >
                ${textoBoton}
            </button>
            
            <!-- Sección de prueba de validación del backend -->
            <div class="validacion-backend">
                <div class="validacion-header">
                    <span class="validacion-icon">🔧</span>
                    <span class="validacion-titulo">Probar Validación del Backend</span>
                </div>
                <div class="validacion-controls">
                    <select id="select-estado-${paquete.id}" class="estado-select">
                        <option value="">-- Seleccionar Estado --</option>
                        <option value="CREADO">📝 CREADO</option>
                        <option value="EN_TRANSITO">🚚 EN TRÁNSITO</option>
                        <option value="ENTREGADO">✅ ENTREGADO</option>
                    </select>
                    <button
                        class="btn btn-test"
                        onclick="cambiarEstadoManual(${paquete.id})"
                        id="btn-test-${paquete.id}"
                    >
                        Intentar Cambio
                    </button>
                </div>
                <p class="validacion-info">
                    ℹ️ Este selector permite intentar cualquier transición. 
                    El backend rechazará las inválidas.
                </p>
            </div>
        </div>
    `;

    return card;
}

// ==========================================
// GESTIÓN DE PAQUETES - CAMBIAR ESTADO
// ==========================================

/**
 * Cambia el estado de un paquete
 * Valida la transición y actualiza el backend
 * @param {number} paqueteId - ID del paquete a actualizar
 * @param {string} nuevoEstado - Nuevo estado deseado
 */
/**
 * Cambia el estado de un paquete de forma manual (permite cualquier estado)
 * Esta función demuestra que el backend valida las transiciones
 * @param {number} paqueteId - ID del paquete
 */
async function cambiarEstadoManual(paqueteId) {
    const select = document.getElementById(`select-estado-${paqueteId}`);
    const nuevoEstado = select.value;
    
    if (!nuevoEstado) {
        mostrarToast('⚠️ Selecciona un estado primero', 'warning', 3000);
        return;
    }
    
    const btn = document.getElementById(`btn-test-${paqueteId}`);
    const textoOriginal = btn.textContent;
    btn.disabled = true;
    btn.textContent = '⏳ Probando...';
    
    // Encontrar el paquete actual
    const paquete = paquetes.find(p => p.id === paqueteId);
    const estadoActual = paquete ? paquete.estado : 'DESCONOCIDO';
    
    try {
        const response = await fetch(`${API_BASE_URL}/paquetes/${paqueteId}/estado`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ estado: nuevoEstado })
        });

        if (!response.ok) {
            const error = await response.json();
            // El backend rechazó la transición - esto es lo esperado para transiciones inválidas
            throw new Error(error.detail || 'Error al cambiar el estado');
        }

        // Si llegamos aquí, la transición fue válida
        const paqueteActualizado = await response.json();
        mostrarToast(
            `✅ Transición válida: ${estadoActual} → ${nuevoEstado}`,
            'success',
            5000
        );
        
        // Recargar paquetes
        await cargarPaquetes();
        
    } catch (error) {
        // El backend rechazó la transición inválida
        mostrarToast(
            `Peticion invalida: ${estadoActual} → ${nuevoEstado}. ${error.message}`,
            'error',
            6000
        );
        mostrarErrorLista(`Validación del backend: ${error.message}`);
    } finally {
        btn.disabled = false;
        btn.textContent = textoOriginal;
        select.value = ''; // Resetear el select
    }
}

async function cambiarEstadoPaquete(paqueteId, nuevoEstado) {
    if (!nuevoEstado) {
        mostrarErrorLista('El paquete ya está en estado final (ENTREGADO)');
        return;
    }

    const btn = document.getElementById(`btn-${paqueteId}`);
    const textoOriginal = btn.textContent;
    btn.disabled = true;
    btn.textContent = '⏳ Actualizando...';

    try {
        const response = await fetch(`${API_BASE_URL}/paquetes/${paqueteId}/estado`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ estado: nuevoEstado })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'Error al cambiar el estado');
        }

        const paqueteActualizado = await response.json();
        
        // Éxito - mostrar notificación
        const mensajesEstado = {
            EN_TRANSITO: '🚚 Paquete marcado como EN TRÁNSITO',
            ENTREGADO: '✅ ¡Paquete ENTREGADO exitosamente!'
        };
        
        mostrarToast(
            mensajesEstado[nuevoEstado] || 'Estado actualizado',
            'success',
            4000
        );
        
        // Recargar lista
        await cargarPaquetes();

    } catch (error) {
        mostrarToast(error.message, 'error', 5000);
        mostrarErrorLista(error.message);
        btn.disabled = false;
        btn.textContent = textoOriginal;
    }
}

// ==========================================
// SISTEMA DE BÚSQUEDA
// ==========================================

/**
 * Maneja la búsqueda en tiempo real de paquetes
 * Filtra por ID, nombre del destinatario o dirección
 * @param {Event} e - Evento input del campo de búsqueda
 */
function handleSearch(e) {
    const termino = e.target.value.trim().toLowerCase();
    const clearButton = document.getElementById('clearSearch');
    const searchResults = document.getElementById('searchResults');
    
    // Mostrar/ocultar botón de limpiar
    clearButton.style.display = termino ? 'flex' : 'none';
    
    if (!termino) {
        // Sin búsqueda, mostrar todos
        renderizarPaquetes();
        searchResults.style.display = 'none';
        return;
    }
    
    // Filtrar paquetes
    const paquetesFiltrados = paquetes.filter(paquete => {
        const id = paquete.id.toString();
        const nombre = paquete.nombre_destinatario.toLowerCase();
        const direccion = paquete.direccion.toLowerCase();
        
        return id.includes(termino) || 
               nombre.includes(termino) || 
               direccion.includes(termino);
    });
    
    // Mostrar resultados
    renderizarPaquetes(paquetesFiltrados);
    
    // Mostrar info de búsqueda
    if (paquetesFiltrados.length > 0) {
        searchResults.textContent = `📦 ${paquetesFiltrados.length} paquete${paquetesFiltrados.length !== 1 ? 's' : ''} encontrado${paquetesFiltrados.length !== 1 ? 's' : ''}`;
        searchResults.className = 'search-results-info search-results-found';
        searchResults.style.display = 'block';
    } else {
        searchResults.textContent = '❌ No se encontraron resultados';
        searchResults.className = 'search-results-info search-results-empty';
        searchResults.style.display = 'block';
    }
}

/**
 * Limpia el campo de búsqueda y muestra todos los paquetes
 */
function limpiarBusqueda() {
    const searchInput = document.getElementById('searchInput');
    const clearButton = document.getElementById('clearSearch');
    const searchResults = document.getElementById('searchResults');
    
    searchInput.value = '';
    clearButton.style.display = 'none';
    searchResults.style.display = 'none';
    
    renderizarPaquetes();
}

// ==========================================
// UTILIDADES Y HELPERS
// ==========================================

/**
 * Formatea una fecha ISO a formato legible
 * @param {string} fechaISO - Fecha en formato ISO (YYYY-MM-DDTHH:mm:ss)
 * @returns {string} Fecha formateada (ej: "18 nov 2025, 13:30")
 */
function formatearFecha(fechaISO) {
    const fecha = new Date(fechaISO);
    return fecha.toLocaleString('es-CO', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

/**
 * Obtiene la clase CSS según el estado del paquete
 * @param {string} estado - Estado del paquete
 * @returns {string} Clase CSS correspondiente
 */
function getEstadoClass(estado) {
    const clases = {
        CREADO: 'estado-creado',
        EN_TRANSITO: 'estado-en-transito',
        ENTREGADO: 'estado-entregado'
    };
    return clases[estado] || '';
}

/**
 * Obtiene el emoji representativo según el estado del paquete
 * @param {string} estado - Estado del paquete
 * @returns {string} Emoji correspondiente
 */
function getEstadoEmoji(estado) {
    const emojis = {
        CREADO: '📝',
        EN_TRANSITO: '🚚',
        ENTREGADO: '✅'
    };
    return emojis[estado] || '📦';
}

/**
 * Obtiene el texto del botón de cambio de estado
 * @param {string} estado - Estado actual del paquete
 * @returns {string} Texto para el botón
 */
function getTextoBoton(estado) {
    const siguienteEstado = TRANSICIONES[estado];
    
    if (!siguienteEstado) {
        return 'Entregado';
    }
    
    const textos = {
        EN_TRANSITO: 'Marcar en Tránsito',
        ENTREGADO: 'Marcar como Entregado'
    };
    
    return textos[siguienteEstado] || 'Siguiente Estado';
}

// ==========================================
// MANEJO DE MENSAJES Y FEEDBACK
// ==========================================

/**
 * Muestra un mensaje de error en el formulario
 * @param {string} mensaje - Mensaje de error a mostrar
 */
function mostrarErrorFormulario(mensaje) {
    const errorDiv = document.getElementById('formError');
    const errorMsg = document.getElementById('formErrorMessage');
    const exitoDiv = document.getElementById('formExito');

    exitoDiv.style.display = 'none';
    errorMsg.textContent = mensaje;
    errorDiv.style.display = 'flex';

    setTimeout(() => {
        errorDiv.style.display = 'none';
    }, 5000);
}

/**
 * Muestra un mensaje de éxito en el formulario
 */
function mostrarExitoFormulario() {
    const exitoDiv = document.getElementById('formExito');
    const errorDiv = document.getElementById('formError');

    errorDiv.style.display = 'none';
    exitoDiv.style.display = 'flex';

    setTimeout(() => {
        exitoDiv.style.display = 'none';
    }, 3000);
}

/**
 * Limpia todos los campos del formulario
 */
function limpiarFormulario() {
    document.getElementById('nombreDestinatario').value = '';
    document.getElementById('direccion').value = '';
}

/**
 * Muestra un error de conexión con el backend
 * @param {string} mensaje - Mensaje de error
 */
function mostrarErrorConexion(mensaje) {
    const alertError = document.getElementById('alertError');
    const errorMessage = document.getElementById('errorMessage');

    errorMessage.textContent = mensaje + ' Asegúrate de que el backend esté ejecutándose en http://localhost:8000';
    alertError.style.display = 'flex';
}

/**
 * Muestra un error en la sección de lista de paquetes
 * @param {string} mensaje - Mensaje de error
 */
function mostrarErrorLista(mensaje) {
    const errorDiv = document.getElementById('listaErrorMessage');
    const errorText = document.getElementById('listaErrorText');

    errorText.textContent = mensaje;
    errorDiv.style.display = 'flex';

    setTimeout(() => {
        errorDiv.style.display = 'none';
    }, 5000);
}

/**
 * Muestra notificación de bienvenida al cargar la aplicación por primera vez
 * Solo se muestra si no hay paquetes en el sistema
 */
function mostrarNotificacionBienvenida() {
    setTimeout(() => {
        if (paquetes.length === 0) {
            mostrarToast(
                '👋 ¡Bienvenido! Crea tu primer paquete para empezar',
                'info',
                6000
            );
        }
    }, 1000);
}


// ==========================================
// FIN DEL ARCHIVO
// ==========================================

