# Inventory Management System

Project sederhana untuk Tugas 11 nomor 2.

## Teknologi
- Frontend: HTML, CSS, JavaScript
- Backend: Python Flask
- Komunikasi: HTTP REST API
- Data: file JSON (tanpa database)

## Menjalankan project
1. Pastikan Python sudah terpasang.
2. Buka terminal di folder project.
3. Buat virtual environment (opsional tetapi disarankan):

   Windows:
   ```bash
   py -m venv .venv
   .venv\Scripts\activate
   ```

   macOS/Linux:
   ```bash
   python3 -m venv .venv
   source .venv/bin/activate
   ```

4. Install dependency:
   ```bash
   pip install -r requirements.txt
   ```

5. Jalankan backend:
   ```bash
   python app.py
   ```

6. Buka browser ke http://127.0.0.1:5000

## Endpoint API
| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/health` | Memeriksa API |
| GET | `/api/products` | Melihat produk |
| POST | `/api/products` | Menambah produk |
| PUT | `/api/products/<id>` | Mengubah produk |
| DELETE | `/api/products/<id>` | Menghapus produk |
| GET/POST | `/api/categories` | Melihat/menambah kategori |
| PUT/DELETE | `/api/categories/<id>` | Mengubah/menghapus kategori |
| GET/POST | `/api/suppliers` | Melihat/menambah supplier |
| PUT/DELETE | `/api/suppliers/<id>` | Mengubah/menghapus supplier |

Data tersimpan pada folder `data/` sebagai file JSON. Tidak menggunakan database.

## Catatan
Halaman login/register pada versi awal ini merupakan simulasi antarmuka untuk demo, bukan autentikasi produksi. Jangan gunakan password asli.
