"""
Schemas de Pydantic para validación de datos de entrada y salida
"""
from pydantic import BaseModel, Field, ConfigDict
from datetime import datetime
from typing import Optional

from .models import EstadoPaquete


class PaqueteCreate(BaseModel):
    """
    Schema para crear un nuevo paquete.
    Solo requiere nombre del destinatario y dirección.
    El estado y fecha se asignan automáticamente.
    """
    nombre_destinatario: str = Field(..., min_length=1, max_length=200, description="Nombre del destinatario")
    direccion: str = Field(..., min_length=1, max_length=500, description="Dirección de entrega")


class PaqueteEstadoUpdate(BaseModel):
    """
    Schema para actualizar el estado de un paquete.
    """
    estado: EstadoPaquete = Field(..., description="Nuevo estado del paquete")


class PaqueteResponse(BaseModel):
    """
    Schema de respuesta con todos los datos del paquete.
    """
    id: int
    nombre_destinatario: str
    direccion: str
    estado: EstadoPaquete
    fecha_creacion: datetime

    model_config = ConfigDict(from_attributes=True)


class ErrorResponse(BaseModel):
    """
    Schema para mensajes de error
    """
    detail: str


