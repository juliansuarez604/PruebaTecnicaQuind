"""
Operaciones CRUD para el modelo Paquete
"""
from sqlalchemy.orm import Session
from typing import List, Optional
from fastapi import HTTPException, status

from .models import Paquete, EstadoPaquete
from .schemas import PaqueteCreate, PaqueteEstadoUpdate


# Definir las transiciones válidas de estado
TRANSICIONES_VALIDAS = {
    EstadoPaquete.CREADO: [EstadoPaquete.EN_TRANSITO],
    EstadoPaquete.EN_TRANSITO: [EstadoPaquete.ENTREGADO],
    EstadoPaquete.ENTREGADO: []  # Estado final, no puede cambiar más
}


def validar_transicion_estado(estado_actual: EstadoPaquete, nuevo_estado: EstadoPaquete) -> bool:
    """
    Valida si la transición de estado es válida.
    
    Args:
        estado_actual: Estado actual del paquete
        nuevo_estado: Nuevo estado deseado
        
    Returns:
        True si la transición es válida
        
    Raises:
        HTTPException: Si la transición no es válida
    """
    if estado_actual == nuevo_estado:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"El paquete ya está en estado {estado_actual.value}"
        )
    
    estados_permitidos = TRANSICIONES_VALIDAS.get(estado_actual, [])
    
    if nuevo_estado not in estados_permitidos:
        if estado_actual == EstadoPaquete.ENTREGADO:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="El paquete ya fue ENTREGADO. No se puede cambiar su estado."
            )
        
        # Verificar si es intento de retroceso
        orden_estados = [EstadoPaquete.CREADO, EstadoPaquete.EN_TRANSITO, EstadoPaquete.ENTREGADO]
        indice_actual = orden_estados.index(estado_actual)
        indice_nuevo = orden_estados.index(nuevo_estado)
        
        if indice_nuevo < indice_actual:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"No se puede retroceder de {estado_actual.value} a {nuevo_estado.value}"
            )
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"No se puede saltar de {estado_actual.value} a {nuevo_estado.value}. " +
                       f"Estados permitidos: {', '.join([e.value for e in estados_permitidos])}"
            )
    
    return True


def crear_paquete(db: Session, paquete: PaqueteCreate) -> Paquete:
    """
    Crea un nuevo paquete en la base de datos.
    
    Args:
        db: Sesión de base de datos
        paquete: Datos del paquete a crear
        
    Returns:
        Paquete creado
    """
    db_paquete = Paquete(
        nombre_destinatario=paquete.nombre_destinatario,
        direccion=paquete.direccion,
        estado=EstadoPaquete.CREADO  # Siempre empieza en CREADO
    )
    db.add(db_paquete)
    db.commit()
    db.refresh(db_paquete)
    return db_paquete


def obtener_paquetes(db: Session, skip: int = 0, limit: int = 100) -> List[Paquete]:
    """
    Obtiene una lista de paquetes.
    
    Args:
        db: Sesión de base de datos
        skip: Número de registros a saltar (paginación)
        limit: Número máximo de registros a devolver
        
    Returns:
        Lista de paquetes
    """
    return db.query(Paquete).offset(skip).limit(limit).all()


def obtener_paquete_por_id(db: Session, paquete_id: int) -> Optional[Paquete]:
    """
    Obtiene un paquete específico por su ID.
    
    Args:
        db: Sesión de base de datos
        paquete_id: ID del paquete
        
    Returns:
        Paquete encontrado o None
        
    Raises:
        HTTPException: Si el paquete no existe
    """
    paquete = db.query(Paquete).filter(Paquete.id == paquete_id).first()
    if not paquete:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Paquete con ID {paquete_id} no encontrado"
        )
    return paquete


def actualizar_estado_paquete(
    db: Session, 
    paquete_id: int, 
    actualizacion_estado: PaqueteEstadoUpdate
) -> Paquete:
    """
    Actualiza el estado de un paquete, validando la transición.
    
    Args:
        db: Sesión de base de datos
        paquete_id: ID del paquete
        actualizacion_estado: Nuevo estado
        
    Returns:
        Paquete actualizado
        
    Raises:
        HTTPException: Si el paquete no existe o la transición no es válida
    """
    paquete = obtener_paquete_por_id(db, paquete_id)
    
    # Validar la transición de estado
    validar_transicion_estado(paquete.estado, actualizacion_estado.estado)
    
    # Actualizar el estado
    paquete.estado = actualizacion_estado.estado
    db.commit()
    db.refresh(paquete)
    
    return paquete


