"""
Modelos de base de datos usando SQLAlchemy
"""
from sqlalchemy import Column, Integer, String, DateTime, Enum as SQLEnum
from datetime import datetime
import enum

from .database import Base


class EstadoPaquete(str, enum.Enum):
    """
    Estados posibles de un paquete.
    La transición debe ser en orden: CREADO -> EN_TRANSITO -> ENTREGADO
    """
    CREADO = "CREADO"
    EN_TRANSITO = "EN_TRANSITO"
    ENTREGADO = "ENTREGADO"


class Paquete(Base):
    """
    Modelo de Paquete para el sistema de seguimiento
    """
    __tablename__ = "paquetes"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    nombre_destinatario = Column(String, nullable=False, index=True)
    direccion = Column(String, nullable=False)
    estado = Column(SQLEnum(EstadoPaquete), nullable=False, default=EstadoPaquete.CREADO)
    fecha_creacion = Column(DateTime, nullable=False, default=datetime.utcnow)

    def __repr__(self):
        return f"<Paquete(id={self.id}, destinatario={self.nombre_destinatario}, estado={self.estado})>"


