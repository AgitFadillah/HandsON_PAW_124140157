from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import engine
from app.models import Matkul

KODE = "IF25-22016"
NAMA = "PBO"
SKS = 3

with Session(engine) as session:
    ada = session.scalars(
        select(Matkul).where(Matkul.kode == KODE)
    ).first()

    if ada is None:
        session.add(Matkul(kode=KODE, nama=NAMA, sks=SKS))
        #session.commit()
        print("dijalankan: baris baru ditambahkan")
    else:
        print("dijalankan: kode sudah ada, data tidak diubah")
