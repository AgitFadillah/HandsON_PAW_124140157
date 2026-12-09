from sqlalchemy import Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy import CheckConstraint

from .database import Base

class Matkul(Base):
    __tablename__ = "matkul"
    __table_args__ = (
        CheckConstraint("sks BETWEEN 1 AND 6"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    kode: Mapped[str] = mapped_column(String(12), unique=True)
    nama: Mapped[str] = mapped_column(Text)
    sks: Mapped[int] = mapped_column(Integer)
    deskripsi: Mapped[str] = mapped_column(Text, default="")

# TODO: class Matkul(Base) untuk tabel matkul: id, kode, nama, sks
