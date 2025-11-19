"""
========================================
SISTEMA DE SEGUIMIENTO DE PAQUETES
Backend - API REST con FastAPI
========================================

Aplicación backend para gestionar el seguimiento de paquetes de envío.
Implementa validaciones de transiciones de estado y operaciones CRUD.

Autor: Julian Suarez
Versión: 1.0.0
"""
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List

from .database import engine, get_db, Base
from .models import Paquete
from .schemas import PaqueteCreate, PaqueteResponse, PaqueteEstadoUpdate, ErrorResponse
from . import crud

# Crear las tablas en la base de datos
Base.metadata.create_all(bind=engine)

# Crear la aplicación FastAPI
app = FastAPI(
    title="Sistema de Seguimiento de Paquetes",
    description="API REST para gestionar el seguimiento de paquetes",
    version="1.0.0",
)

# Configurar CORS para permitir peticiones desde el frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # En producción, especificar dominios permitidos
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/", tags=["Root"])
async def root():
    """
    Endpoint raíz - Información de la API
    """
    return {
        "mensaje": "API de Seguimiento de Paquetes",
        "version": "1.0.0",
        "documentacion": "/docs",
        "endpoints": {
            "crear_paquete": "POST /paquetes",
            "listar_paquetes": "GET /paquetes",
            "obtener_paquete": "GET /paquetes/{id}",
            "cambiar_estado": "PUT /paquetes/{id}/estado"
        }
    }


@app.post(
    "/paquetes",
    response_model=PaqueteResponse,
    status_code=status.HTTP_201_CREATED,
    tags=["Paquetes"],
    summary="Crear un nuevo paquete",
    responses={
        201: {"description": "Paquete creado exitosamente"},
        400: {"model": ErrorResponse, "description": "Datos inválidos"}
    }
)
async def crear_paquete(
    paquete: PaqueteCreate,
    db: Session = Depends(get_db)
):
    """
    Crea un nuevo paquete en el sistema.
    
    - **nombre_destinatario**: Nombre de la persona que recibirá el paquete
    - **direccion**: Dirección de entrega
    
    El paquete se crea automáticamente con estado CREADO y fecha actual.
    """
    return crud.crear_paquete(db=db, paquete=paquete)


@app.get(
    "/paquetes",
    response_model=List[PaqueteResponse],
    tags=["Paquetes"],
    summary="Listar todos los paquetes",
    responses={
        200: {"description": "Lista de paquetes"}
    }
)
async def listar_paquetes(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """
    Obtiene una lista de todos los paquetes en el sistema.
    
    - **skip**: Número de registros a saltar (para paginación)
    - **limit**: Número máximo de registros a devolver (máximo 100)
    """
    paquetes = crud.obtener_paquetes(db=db, skip=skip, limit=limit)
    return paquetes


@app.get(
    "/paquetes/{paquete_id}",
    response_model=PaqueteResponse,
    tags=["Paquetes"],
    summary="Obtener un paquete específico",
    responses={
        200: {"description": "Paquete encontrado"},
        404: {"model": ErrorResponse, "description": "Paquete no encontrado"}
    }
)
async def obtener_paquete(
    paquete_id: int,
    db: Session = Depends(get_db)
):
    """
    Obtiene los detalles de un paquete específico por su ID.
    
    - **paquete_id**: ID único del paquete
    """
    return crud.obtener_paquete_por_id(db=db, paquete_id=paquete_id)


@app.put(
    "/paquetes/{paquete_id}/estado",
    response_model=PaqueteResponse,
    tags=["Paquetes"],
    summary="Cambiar el estado de un paquete",
    responses={
        200: {"description": "Estado actualizado exitosamente"},
        400: {"model": ErrorResponse, "description": "Transición de estado inválida"},
        404: {"model": ErrorResponse, "description": "Paquete no encontrado"}
    }
)
async def cambiar_estado_paquete(
    paquete_id: int,
    actualizacion: PaqueteEstadoUpdate,
    db: Session = Depends(get_db)
):
    """
    Cambia el estado de un paquete.
    
    **Reglas de transición:**
    - CREADO → EN_TRANSITO (permitido)
    - EN_TRANSITO → ENTREGADO (permitido)
    - No se puede saltar estados
    - No se puede retroceder de estado
    - ENTREGADO es un estado final
    
    - **paquete_id**: ID del paquete a actualizar
    - **estado**: Nuevo estado (CREADO, EN_TRANSITO, ENTREGADO)
    """
    return crud.actualizar_estado_paquete(
        db=db,
        paquete_id=paquete_id,
        actualizacion_estado=actualizacion
    )


# Endpoint de salud para verificar que el servidor está funcionando
@app.get("/health", tags=["Health"])
async def health_check():
    """
    Endpoint de health check
    """
    return {"status": "ok", "message": "El servidor está funcionando correctamente"}


