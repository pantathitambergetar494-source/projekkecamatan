# UMKM Analytics Backend API

Backend API untuk Dashboard Analisis Data UMKM Dampak Banjir Kecamatan Syamtalira Bayu.

## 🚀 Features

- ✅ Upload & Parse CSV/Excel files
- ✅ Smart data validation (NIK, format, duplicates)
- ✅ Real-time data filtering & search
- ✅ AI-powered insights & recommendations
- ✅ Comprehensive analytics & metrics
- ✅ CORS enabled untuk frontend
- ✅ Error handling & response formatting
- ✅ In-memory data storage (no database required)

## 📋 Prerequisites

- Node.js v14+ 
- npm atau yarn

## 🔧 Installation

1. **Clone atau copy backend folder ke project**

```bash
cd backend
npm install
```

2. **Setup environment variables**

File `.env` sudah disediakan, sesuaikan jika diperlukan:

```env
NODE_ENV=development
PORT=5000
CORS_ORIGIN=http://localhost:3000,http://localhost:5173
MAX_FILE_SIZE=10485760
ALLOWED_EXTENSIONS=csv,xlsx
```

3. **Install dependencies**

```bash
npm install
```

## ▶️ Running the Server

**Development mode** (dengan auto-reload):
```bash
npm run dev
```

**Production mode**:
```bash
npm start
```

Server akan berjalan di `http://localhost:5000`

## 📚 API Endpoints

### Upload Endpoints

#### `POST /api/upload`
Upload dan parse CSV/Excel file

**Request:**
```bash
curl -X POST http://localhost:5000/api/upload \
  -F "file=@data.csv"
```

**Response:**
```json
{
  "success": true,
  "message": "Berhasil memuat 10 data UMKM",
  "data": {
    "totalRecords": 10,
    "processedRecords": 10,
    "duplicatesDetected": 0,
    "errors": [],
    "duplicates": [],
    "data": [...]
  }
}
```

#### `GET /api/upload/data`
Get filtered data dengan pagination

**Query Parameters:**
- `desa` - Filter by village (optional)
- `search` - Search by name/NIK/desa (optional)
- `page` - Page number (default: 1)
- `limit` - Records per page (default: 10, max: 100)

**Example:**
```bash
curl "http://localhost:5000/api/upload/data?desa=Beunot&search=Tani&page=1&limit=10"
```

#### `GET /api/upload/desa`
Get list of unique villages

```bash
curl http://localhost:5000/api/upload/desa
```

#### `GET /api/upload/stats`
Get dataset statistics

```bash
curl http://localhost:5000/api/upload/stats
```

**Response:**
```json
{
  "success": true,
  "data": {
    "totalRecords": 10,
    "totalLoss": 405000000,
    "avgLoss": 40500000,
    "categoryCount": {
      "Berat": 3,
      "Sedang": 4,
      "Ringan": 3
    },
    "affectedVillages": 4,
    "nikValidation": {
      "valid": 8,
      "invalid": 2
    }
  }
}
```

#### `DELETE /api/upload/clear`
Clear current dataset

```bash
curl -X DELETE http://localhost:5000/api/upload/clear
```

---

### Analysis Endpoints

#### `GET /api/analysis/insights`
Get AI insights dan rekomendasi

**Query Parameters:**
- `desa` - Filter by village (optional, default: 'Semua Desa')

**Example:**
```bash
curl "http://localhost:5000/api/analysis/insights?desa=Beunot"
```

**Response:**
```json
{
  "success": true,
  "data": {
    "summary": "Menampilkan 3 data UMKM di Beunot...",
    "highlight": "⚠️ 1 UMKM kategori BERAT membutuhkan perhatian prioritas.",
    "action": "PRIORITAS: Fokus pada 1 UMKM berat di Beunot...",
    "riskLevel": "HIGH",
    "metrics": {
      "totalKerugian": 165000000,
      "avgKerugian": 55000000,
      "maxKerugian": 120000000,
      "minKerugian": 8500000,
      "kategoriCount": {
        "Berat": 1,
        "Sedang": 1,
        "Ringan": 1
      },
      "worstDesaName": "Beunot",
      "worstDesaLoss": 165000000
    }
  }
}
```

#### `GET /api/analysis/report`
Get detailed analysis report

```bash
curl "http://localhost:5000/api/analysis/report?desa=Beunot"
```

**Response:**
```json
{
  "success": true,
  "data": {
    "totalData": 3,
    "totalKerugian": 165000000,
    "byCategory": {
      "Berat": 1,
      "Sedang": 1,
      "Ringan": 1
    },
    "byDesa": {...},
    "byJenis": {...},
    "topAffected": [...],
    "statistik": {
      "total": 165000000,
      "mean": 55000000,
      "median": 45000000,
      "min": 8500000,
      "max": 120000000,
      "stdDev": 38840...
    }
  }
}
```

#### `GET /api/analysis/by-category`
Get metrics by category (Ringan, Sedang, Berat)

```bash
curl "http://localhost:5000/api/analysis/by-category?desa=Beunot"
```

#### `GET /api/analysis/by-desa`
Get metrics by village

```bash
curl http://localhost:5000/api/analysis/by-desa
```

#### `GET /api/analysis/by-jenis`
Get metrics by business type

```bash
curl http://localhost:5000/api/analysis/by-jenis
```

#### `GET /health`
Health check

```bash
curl http://localhost:5000/health
```

---

## 🔍 CSV Format Requirements

Format CSV yang diterima:

| No | Nama | NIK | Desa | Jenis | Kerugian |
|---|---|---|---|---|---|
| 1 | Kopi Gampong | 1103045506900001 | Pulo Blang | Kuliner | 15000000 |
| 2 | UD. Tani Makmur | 11030420018500 | Beunot | Pertanian | 45000000 |

**Kolom yang dikenali:**
- `No`, `Nama`, `Nama Usaha`, `Name` → Nama usaha
- `NIK`, `NIK Pemilik` → NIK pemilik
- `Desa`, `Nama Desa` → Nama desa
- `Jenis`, `Jenis Usaha` → Jenis usaha
- `Kerugian`, `Jumlah Kerugian` → Nilai kerugian (numeric)

---

## ✅ Data Validation

Backend melakukan validasi:

1. **NIK Validation:**
   - ✅ **Valid**: Tepat 16 digit
   - ⚠️ **Pembulatan**: Berakhir dengan "00" (kemungkinan pembulatan Excel)
   - ❌ **Tidak Standar**: Kurang/lebih dari 16 digit

2. **Data Validation:**
   - Nama usaha tidak boleh kosong
   - Kerugian harus numeric
   - Desa dan Jenis otomatis dikategorisasi
   - Duplikat dideteksi berdasarkan NIK + Nama

---

## 🤖 AI Insights Logic

Rekomendasi AI dihasilkan berdasarkan:

- **Risk Level**: HIGH (ada Berat), MEDIUM (>50% Sedang), LOW (mayoritas Ringan)
- **Priority**: URGENT (ada Berat), HIGH (banyak Sedang), NORMAL (mayoritas Ringan)
- **Action**: Rekomendasi spesifik berdasarkan desa dan kategori terparah

---

## 🔗 Integration dengan Frontend

Update API endpoint di frontend (AnalyticsDashboard.tsx):

```javascript
const API_BASE = 'http://localhost:5000/api';

// Upload
const uploadResponse = await fetch(`${API_BASE}/upload`, {
  method: 'POST',
  body: formData
});

// Get insights
const insights = await fetch(`${API_BASE}/analysis/insights?desa=${filterDesa}`);

// Get filtered data
const data = await fetch(`${API_BASE}/upload/data?desa=${desa}&search=${search}&page=${page}`);
```

---

## 📁 Project Structure

```
backend/
├── src/
│   ├── server.js                 # Main Express server
│   ├── controllers/
│   │   ├── uploadController.js   # Upload logic
│   │   └── analysisController.js # Analysis logic
│   ├── routes/
│   │   ├── uploadRoutes.js       # Upload endpoints
│   │   └── analysisRoutes.js     # Analysis endpoints
│   ├── middleware/
│   │   └── responseHandler.js    # Response formatting & error handling
│   └── utils/
│       ├── csvParser.js          # CSV parsing & validation
│       └── analysisEngine.js     # AI insights generation
├── package.json                  # Dependencies
├── .env                          # Environment variables
└── README.md                     # Documentation
```

---

## 🐛 Troubleshooting

**Port sudah terpakai:**
```bash
# Ubah PORT di .env atau jalankan di port lain
PORT=5001 npm start
```

**CORS Error:**
Pastikan `CORS_ORIGIN` di `.env` sesuai dengan frontend URL

**CSV Parse Error:**
- Pastikan format CSV benar
- Cek delimiter (harus koma)
- Hindari karakter spesial di nama

---

## 📝 Notes

- **Data Storage**: In-memory (tidak tersimpan di database)
- **Data Persistence**: Hilang saat server restart
- **Concurrent Requests**: Aman untuk multiple clients
- **Max File Size**: 10MB (dapat diubah di `.env`)

---

## 🚀 Deployment

Untuk production, deploy ke:
- Heroku
- Railway
- Render
- VPS

Pastikan:
1. Set `NODE_ENV=production`
2. Update `CORS_ORIGIN` dengan domain frontend
3. Set `PORT` sesuai requirement provider

---

## 📧 Support

Untuk pertanyaan atau issue, hubungi developer.
