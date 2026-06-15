const path = require("path");
const { DatabaseSync } = require("node:sqlite");

const db = new DatabaseSync(path.join(__dirname, "gerex.db"));

db.exec(`
    CREATE TABLE IF NOT EXISTS region (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nama_region VARCHAR(50) NOT NULL
    );

    CREATE TABLE IF NOT EXISTS gugus (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        region_id INTEGER NOT NULL REFERENCES region(id),
        nama_gugus VARCHAR(50) NOT NULL
    );

    CREATE TABLE IF NOT EXISTS mahasiswa (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        gugus_id INTEGER NOT NULL REFERENCES gugus(id),
        nrp VARCHAR(14) NOT NULL,
        nama VARCHAR(100) NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_mahasiswa_nrp ON mahasiswa(nrp);
`);

const { count } = db.prepare("SELECT COUNT(*) AS count FROM mahasiswa").get();
if (count === 0) {
  db.exec(`
        INSERT INTO region (id, nama_region) VALUES
            (1, 'Middle Kingdom Legacy'),
            (2, 'Republic Pioneers');

        INSERT INTO gugus (id, region_id, nama_gugus) VALUES
            (1, 1, 'Wang Anshi'),
            (2, 1, 'Confucius'),
            (3, 2, 'Charles de Gaulle'),
            (4, 2, 'Napoleon Bonaparte');

        INSERT INTO mahasiswa (gugus_id, nrp, nama) VALUES
            (1, '5025251001', 'Muhammad Faiz'),
            (1, '5025251002', 'Siti Nurhaliza'),
            (2, '5025251003', 'Budi Santoso'),
            (3, '5025251004', 'Andi Wijaya'),
            (4, '5025251005', 'Dewi Lestari');
    `);
}

const findStudentByNrpStmt = db.prepare(`
    SELECT
        m.nrp,
        m.nama,
        g.nama_gugus AS gugus,
        r.nama_region AS region
    FROM mahasiswa m
    JOIN gugus g ON m.gugus_id = g.id
    JOIN region r ON g.region_id = r.id
    WHERE m.nrp = ?
`);

function findStudentByNrp(nrp) {
  return findStudentByNrpStmt.get(nrp) || null;
}

module.exports = { findStudentByNrp };
