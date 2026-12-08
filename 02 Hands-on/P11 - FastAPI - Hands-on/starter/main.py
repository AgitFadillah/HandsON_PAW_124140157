from typing import Annotated

from fastapi import FastAPI, HTTPException, Path, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field, StringConstraints

app = FastAPI(title="API KRS")

class MatkulIn(BaseModel):
    kode: str = Field(pattern=r"^IF\d{2}-\d{5}$")   
    nama: Annotated[str, StringConstraints(min_length=3, strip_whitespace=True)]
    sks: int = Field(ge=1, le=6)

class MatkulOut(MatkulIn):
    model_config = ConfigDict(from_attributes=True)
        
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DATA: list[dict] = [
    {"kode": "IF25-22014", "nama": "Pengembangan Aplikasi Web", "sks": 3},
    {"kode": "IF25-22017", "nama": "Pengembangan Aplikasi Mobile", "sks": 3},
    {"kode": "IF25-21012", "nama": "Basis Data", "sks": 3},
    {"kode": "IF25-21099", "nama": "Kerja Praktik", "sks": 2},
]

@app.get("/matkul", response_model=list[MatkulOut])
def daftar_matkul(
    sks: Annotated[int | None, Query(ge=1, le=6)] = None,
    batas: Annotated[int, Query(ge=1)] = 12,
):
    hasil = DATA
    if sks is not None:
        hasil = [matkul for matkul in DATA if matkul["sks"] == sks]
    return hasil[:batas]


@app.get("/matkul/{kode}", response_model=MatkulOut)
def detail_matkul(kode: Annotated[str, Path(pattern=r"^IF\d{2}-\d{5}$")]):
    for matkul in DATA:
        if matkul["kode"] == kode:
            return matkul
    raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")

@app.get("/hallo/{nama}")
def halo(nama: str):
    return {"message": f"Hello, {nama}!"}

@app.post("/matkul", response_model=MatkulOut, status_code=201)
def tambah_matkul(matkul: MatkulIn):
    for m in DATA:
        if m["kode"] == matkul.kode:
            raise HTTPException(status_code=409, detail="Mata kuliah sudah ada")
    data_baru = matkul.model_dump()
    DATA.append(data_baru)
    return data_baru


@app.put("/matkul/{kode}", response_model=MatkulOut)
def ubah_matkul(kode: Annotated[str, Path(pattern=r"^IF\d{2}-\d{5}$")], perubahan: MatkulIn):
    for m in DATA:
        if m["kode"] == kode:
            m["nama"] = perubahan.nama
            m["sks"] = perubahan.sks
            return m
    raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")


@app.delete("/matkul/{kode}", status_code=204)
def hapus_matkul(kode: Annotated[str, Path(pattern=r"^IF\d{2}-\d{5}$")]):
    for m in DATA:
        if m["kode"] == kode:
            DATA.remove(m)
            return None
    raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")

# TODO 1: GET /matkul dengan query sks (opsional) dan batas (bawaan 5 + A) *ini done
# TODO 2: GET /matkul/{kode}, 404 bila tidak ada *ini done
# TODO 3: model MatkulIn dan POST /matkul (201, 409 bila kode sudah ada) *ini done
# TODO 4: PUT /matkul/{kode} dan DELETE /matkul/{kode} (204) *ini done
# TODO tingkat 3: CORSMiddleware untuk http://localhost:3000
