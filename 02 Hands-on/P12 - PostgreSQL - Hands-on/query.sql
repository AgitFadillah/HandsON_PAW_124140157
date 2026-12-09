SELECT
  (SELECT COUNT(*) FROM mahasiswa) AS mahasiswa,
  (SELECT COUNT(*) FROM matkul)   AS matkul,
  (SELECT COUNT(*) FROM krs)      AS krs;
