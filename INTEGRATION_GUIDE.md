# Integration Guide - Frontend & Backend

## Quick Start

### 1. Start Backend Server
```bash
cd backend
npm install  # Jika belum
npm start
```
Server akan berjalan di: `http://localhost:5000`

### 2. Update Frontend untuk Connect ke Backend

Edit file `AnalyticsDashboard.tsx` dan tambahkan API integration:

#### A. Setup API Base URL (setelah imports)
```javascript
const API_BASE = 'http://localhost:5000/api';
```

#### B. Replace `handleFileUpload` function dengan:
```javascript
const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0];
  if (!file) return;

  setIsLoadingFile(true);
  
  const formData = new FormData();
  formData.append('file', file);

  fetch(`${API_BASE}/upload`, {
    method: 'POST',
    body: formData
  })
    .then(res => res.json())
    .then(data => {
      if (data.success && data.data.data) {
        setDataSet(data.data.data);
        setIsUploading(false);
        setActiveTab('dashboard');
        setFilterDesa("Semua Desa");
        alert(`Berhasil memuat ${data.data.totalRecords} data UMKM!`);
      } else {
        alert(data.message || "Format CSV kosong atau tidak sesuai.");
      }
    })
    .catch(err => {
      alert(`Error: ${err.message}`);
    })
    .finally(() => {
      setIsLoadingFile(false);
    });
};
```

#### C. Optional: Fetch AI Insights dari Backend
Tambahkan hook baru setelah filter logic:
```javascript
// Fetch AI Insights dari Backend
useEffect(() => {
  const fetchInsights = async () => {
    try {
      const response = await fetch(`${API_BASE}/analysis/insights?desa=${filterDesa}`);
      const result = await response.json();
      if (result.success) {
        // Update aiInsight dengan data dari backend
        // setAiInsight(result.data);
      }
    } catch (err) {
      console.error('Error fetching insights:', err);
    }
  };
  
  if (dataSet.length > 0) {
    fetchInsights();
  }
}, [filterDesa, dataSet]);
```

---

## API Endpoints Reference

### Upload File
```
POST /api/upload
Content-Type: multipart/form-data

Param: file (CSV/Excel)
```

### Get Filtered Data
```
GET /api/upload/data?desa=Beunot&search=Tani&page=1&limit=10
```

### Get Unique Desa
```
GET /api/upload/desa
```

### Get Dataset Stats
```
GET /api/upload/stats
```

### Get AI Insights
```
GET /api/analysis/insights?desa=Beunot
```

### Get Analysis Report
```
GET /api/analysis/report?desa=Beunot
```

### Get Metrics by Category
```
GET /api/analysis/by-category?desa=Beunot
```

---

## Testing dengan cURL

### Test Upload:
```bash
curl -X POST http://localhost:5000/api/upload \
  -F "file=@data.csv"
```

### Test Get Data:
```bash
curl "http://localhost:5000/api/upload/data?limit=5"
```

### Test Get Insights:
```bash
curl "http://localhost:5000/api/analysis/insights"
```

### Test Health:
```bash
curl http://localhost:5000/health
```

---

## Troubleshooting

### Error: connect ECONNREFUSED
- ❌ Backend tidak berjalan
- ✅ Jalankan: `npm start` di folder backend

### Error: CORS origin not allowed
- ❌ Frontend URL tidak di CORS_ORIGIN
- ✅ Update `.env` backend: `CORS_ORIGIN=http://localhost:3000,http://localhost:5173`

### File upload fails
- ❌ Format CSV tidak sesuai
- ✅ Pastikan kolom: Nama, NIK, Desa, Jenis, Kerugian

---

## Next Steps

1. ✅ Backend ready - lihat di `backend/` folder
2. ⏳ Update frontend dengan API integration
3. ⏳ Test upload CSV dari frontend
4. ⏳ Deploy ke production (Heroku/Railway/VPS)

Semua file sudah siap! Tinggal deploy & integrate.
