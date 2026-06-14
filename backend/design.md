# System Design
Di sini saya menyiapkan desain database dan API endpoint beserta contoh output untuk fitur gugus checker.

### NOTE: Gunakan preview markdown untuk pengalaman lebih baik!

## 1. Desain Database
Di sini saya menggunakan SQL database untuk menyimpan data mahasiswa baru karena datanya bersifat read-heavy dan relational (terdiri dari beberapa tabel yang terhubung).

### Tabel `region`

| Nama Kolom | Tipe Data | Keterangan |
| --- | --- | --- |
| `id` | Integer | Primary Key |
| `nama_region` | VARCHAR(50) | Contoh: "Middle Kingdom Legacy" |

### Tabel `gugus`

| Nama Kolom | Tipe Data | Keterangan |
| --- | --- | --- |
| `id` | Integer | Primary Key |
| `region_id` | Integer | Foreign Key yang merujuk ke `region.id` |
| `nama_gugus` | VARCHAR(50) | Contoh: "Wang Anshi", "Charles de Gaulle", dsb |

### Tabel `mahasiswa`

| Nama Kolom | Tipe Data | Keterangan |
| --- | --- | --- |
| `id` | Integer | Primary Key |
| `gugus_id` | Integer | Foreign Key yang merujuk ke `gugus.id` |
| `nrp` | VARCHAR(14) | Nomor Induk Mahasiswa, Indexed |
| `nama` | VARCHAR(100) | Nama lengkap maba |
| `...` | ... | Kolom lain jika butuh data tambahan |

---

### Query Data (SQL JOIN)
Karena data tersebar di 3 tabel, logic di backend API harus JOIN tabel-tabel ini untuk mendapatkan data yang dibutuhkan.

```sql
SELECT 
    m.nrp, 
    m.nama, 
    g.nama_gugus AS gugus, 
    r.nama_region AS region
FROM mahasiswa m
JOIN gugus g ON m.gugus_id = g.id
JOIN region r ON g.region_id = r.id
WHERE m.nrp = '5025231001';

```

Dengan struktur seperti ini, kalau misalnya ada nama Gugus atau Region yang ganti (misal ada typo dari panitia), pengguna cukup update di satu tempat saja (tabel `gugus` atau `region`), dan otomatis data semua maba yang ada di kelompok itu bakal ikut terupdate waktu diakses lewat API.

## 2. Desain API Endpoint
Di sini saya menggunakan pendekatan REST API sederhana untuk mengambil data maba berdasarkan NRP.

### `GET /api/v1/students/{nrp}`
* **Deskripsi:** Mengambil data gugus dan region berdasarkan input NRP.
* **Parameters:** `nrp` (Path parameter, tipe: String)

### Kemungkinan Response:

#### A. Skenario Sukses (200 OK)
Saat user (maba) memasukkan NRP yang valid dan terdaftar.

```json
{
  "status": "success",
  "data": {
    "nrp": "5025251001",
    "nama": "Muhammad Faiz",
    "gugus": "Wang Anshi",
    "region": "Middle Kingdom Legacy"
  },
  "code": 200
}

```

#### B. Skenario Data Tidak Ditemukan (404 Not Found)
Saat maba salah ketik NRP atau datanya memang belum masuk.

```json
{
  "status": "error",
  "message": "Data mahasiswa dengan NRP tersebut tidak ditemukan. Coba cek lagi ya!",
  "code": 404
}

```

#### C. Skenario Terlalu Banyak Request (429 Too Many Requests)
Memproteksi API dari spam atau DDoS dari orang iseng.

```json
{
  "status": "error",
  "message": "Terlalu banyak request. Silakan coba lagi dalam 1 menit.",
  "code": 429
}

```
