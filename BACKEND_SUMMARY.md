# 🚀 Backend Analisis UMKM - Selesai!

Backend untuk web app analisis data UMKM dampak banjir sudah siap. Berikut ringkasannya:

---

## 📦 Struktur Folder

```
data_analisis/
├── backend/                          # ← Backend (BARU)
│   ├── src/
│   │   ├── server.js                # Main server
│   │   ├── controllers/
│   │   │   ├── uploadController.js  # Handle upload
│   │   │   └── analysisController.js # Handle analysis
│   │   ├── routes/
│   │   │   ├── uploadRoutes.js      # Upload endpoints
│   │   │   └── analysisRoutes.js    # Analysis endpoints
│   │   ├── middleware/
│   │   │   └── responseHandler.js   # Error handling
│   │   └── utils/
│   │       ├── csvParser.js         # CSV parsing
│   │       └── analysisEngine.js    # AI insights
│   ├── package.json                 # Dependencies
│   ├── .env                         # Configuration
│   ├── .gitignore                   # Git ignore
│   └── README.md                    # Backend docs
│
├── AnalyticsDashboard.tsx           # Frontend component (existing)
├── package.json                     # Frontend config (BARU)
├── INTEGRATION_GUIDE.md             # How to connect (BARU)
└── BACKEND_SUMMARY.md               # This file
```

---

## 🔧 Tech Stack

**Backend:**
- **Node.js + Express** - API server
- **Multer** - File upload handling
- **csv-parser** - CSV parsing
- **Joi** - Data validation
- **Helmet** - Security
- **Pino** - Logging
- **CORS** - Cross-origin requests

**Features:**
- ✅ Upload CSV/Excel files
- ✅ Smart validation (NIK 16 digit, duplicates)
- ✅ Real-time filtering & search
- ✅ AI insights tanpa API eksternal (smart logic)
- ✅ Metrics breakdown (by category, desa, jenis)
- ✅ In-memory storage (tidak perlu database)
- ✅ Error handling & response formatting

---

## 🚀 Cara Menjalankan

### 1. **Terminal 1 - Backend**
```bash
cd backend
npm install        # Hanya sekali
npm start          # Untuk development: npm run dev
```
Output:
```
✔ Server running on http://localhost:5000
✔ Environment: development
```

### 2. **Terminal 2 - Frontend**
```bash
# Di folder root (data_analisis)
npm install        # Hanya sekali
npm run dev        # Untuk Vite
```

### 3. **Buka Browser**
- Frontend: `http://localhost:5173` (atau port lain)
- Backend API: `http://localhost:5000/api`

---

## 📡 API Endpoints

### Upload
- `POST /api/upload` - Upload CSV file
- `GET /api/upload/data` - Get filtered data
- `GET /api/upload/desa` - Get village list
- `GET /api/upload/stats` - Get statistics
- `DELETE /api/upload/clear` - Clear data

### Analysis
- `GET /api/analysis/insights` - AI insights
- `GET /api/analysis/report` - Full report
- `GET /api/analysis/by-category` - Metrics by category
- `GET /api/analysis/by-desa` - Metrics by village
- `GET /api/analysis/by-jenis` - Metrics by type

---

## 🤖 AI Insights (Smart Logic)

Rekomendasi dihasilkan berdasarkan:

1. **Risk Level:**
   - HIGH: Ada kategori BERAT
   - MEDIUM: >50% kategori SEDANG
   - LOW: Mayoritas RINGAN

2. **Priority Action:**
   - URGENT: Fokus UMKM kategori BERAT
   - HIGH: Strategi untuk kategori SEDANG
   - NORMAL: Pemulihan untuk kategori RINGAN

3. **Recommendations:**
   - Identifikasi desa terparah
   - Saran bantuan modal
   - Program pendampingan bisnis

**Catatan:** Tidak perlu API eksternal, semua logic sudah built-in!

---

## ✅ Validation

Backend mengecek:

1. **NIK Format:**
   - ✅ Valid: 16 digit
   - ⚠️ Excel Rounding: Berakhir '00'
   - ❌ Invalid: <16 atau >16 digit

2. **Data Integrity:**
   - Nama tidak kosong
   - Kerugian harus angka
   - Deteksi duplikat (NIK + Nama)
   - Kategori otomatis (Ringan/Sedang/Berat)

3. **File Upload:**
   - Max 10MB
   - Format: CSV atau Excel
   - Dynamic column detection

---

## 🔌 Integrasi Frontend

Lihat file: **INTEGRATION_GUIDE.md**

Quick update untuk frontend:
```javascript
const API_BASE = 'http://localhost:5000/api';

// Upload file
fetch(`${API_BASE}/upload`, {
  method: 'POST',
  body: formData
});

// Get insights
fetch(`${API_BASE}/analysis/insights?desa=${filterDesa}`);

// Get data dengan filter
fetch(`${API_BASE}/upload/data?desa=${desa}&search=${search}`);
```

---

## 📊 Response Format

Semua response konsisten:

**Success:**
```json
{
  "success": true,
  "message": "Berhasil memuat 10 data UMKM",
  "data": {...},
  "timestamp": "2026-01-25T21:07:27.552Z"
}
```

**Error:**
```json
{
  "success": false,
  "message": "File size too large",
  "timestamp": "2026-01-25T21:07:27.552Z"
}
```

---

## 🧪 Testing

### Dengan cURL:
```bash
# Test health
curl http://localhost:5000/health

# Upload file
curl -X POST http://localhost:5000/api/upload \
  -F "file=@data.csv"

# Get insights
curl "http://localhost:5000/api/analysis/insights"

# Get data dengan filter
curl "http://localhost:5000/api/upload/data?limit=5"
```

### Dengan Postman:
1. Buat request `POST` ke `http://localhost:5000/api/upload`
2. Tab `Body` → `form-data`
3. Key: `file`, Value: select file CSV
4. Send

---

## 📝 Environment Variables

File: `backend/.env`

```env
NODE_ENV=development          # development/production
PORT=5000                    # Port server
CORS_ORIGIN=http://localhost:3000,http://localhost:5173
MAX_FILE_SIZE=10485760       # 10MB
ALLOWED_EXTENSIONS=csv,xlsx  # File types
ANALYSIS_MODE=auto           # Analysis mode
```

---

## 🐛 Common Issues & Solutions

| Problem | Solution |
|---------|----------|
| Port 5000 sudah dipakai | `PORT=5001 npm start` |
| CORS Error | Update `CORS_ORIGIN` di `.env` |
| CSV tidak terbaca | Cek format CSV (kolom harus benar) |
| File upload error | Max 10MB, format CSV/Excel |
| Server tidak berjalan | Pastikan Node v14+ dan `npm install` |

---

## 📚 Dokumentasi Lengkap

- **Backend docs:** `backend/README.md`
- **Integration guide:** `INTEGRATION_GUIDE.md`
- **Frontend:** `AnalyticsDashboard.tsx` (existing)

---

## 🎯 Next Steps

- [ ] Test backend dengan cURL
- [ ] Update frontend dengan API integration
- [ ] Test upload CSV dari frontend
- [ ] Verifikasi AI insights
- [ ] Deploy ke production

---

## 🚀 Deployment

Siap untuk deploy ke:
- **Heroku** (free tier tersedia)
- **Railway** (recommended)
- **Render**
- **VPS** (DigitalOcean, etc)

Update `.env` untuk production dan deploy!

---

## ✨ Features Summary

✅ Upload CSV/Excel
✅ Smart validation
✅ Real-time filtering
✅ Duplicate detection
✅ AI insights (tanpa API eksternal)
✅ Metrics by category/desa/jenis
✅ Statistical analysis
✅ Error handling
✅ CORS enabled
✅ Security headers

---

**Selamat! Backend siap digunakan.** 🎉

Hubungi jika ada pertanyaan atau perlu customization lebih lanjut.
