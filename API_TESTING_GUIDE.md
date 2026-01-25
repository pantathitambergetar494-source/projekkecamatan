# API Testing Guide

## Environment

- **Backend URL:** `http://localhost:5000`
- **Base Path:** `/api`
- **Content-Type:** `application/json` (kecuali upload file)

---

## 1. Health Check

### Request
```
GET http://localhost:5000/health
```

### cURL
```bash
curl http://localhost:5000/health
```

### Expected Response
```json
{
  "success": true,
  "message": "Server is running",
  "data": {
    "message": "Server is running"
  },
  "timestamp": "2026-01-25T21:07:27.552Z"
}
```

---

## 2. Upload CSV File

### Request
```
POST http://localhost:5000/api/upload
Content-Type: multipart/form-data

Body:
  file: [CSV file]
```

### cURL
```bash
curl -X POST http://localhost:5000/api/upload \
  -F "file=@data.csv"
```

### Expected Response
```json
{
  "success": true,
  "message": "Berhasil memuat 8 data UMKM",
  "data": {
    "totalRecords": 8,
    "processedRecords": 8,
    "duplicatesDetected": 0,
    "errors": [],
    "duplicates": [],
    "data": [
      {
        "id": 1,
        "nama": "KOPI GAMPONG",
        "nik": "1103045506900001",
        "desa": "Pulo Blang",
        "jenis": "Kuliner",
        "kerugian": 15000000,
        "kategori": "Sedang",
        "status": "Perlu Verifikasi",
        "nikValidation": {
          "valid": true,
          "status": "Valid"
        }
      }
      // ... more records
    ]
  },
  "timestamp": "2026-01-25T21:07:27.552Z"
}
```

---

## 3. Get Filtered Data

### Request
```
GET http://localhost:5000/api/upload/data?desa=Beunot&search=Tani&page=1&limit=10
```

### Query Parameters
| Parameter | Type | Description | Example |
|-----------|------|-------------|---------|
| desa | string | Filter by village | "Beunot" |
| search | string | Search by name/NIK/desa | "Tani" |
| page | number | Page number | 1 |
| limit | number | Records per page (max 100) | 10 |

### cURL
```bash
# Get all data
curl "http://localhost:5000/api/upload/data"

# With filters
curl "http://localhost:5000/api/upload/data?desa=Beunot"

# With search
curl "http://localhost:5000/api/upload/data?search=Kopi"

# With pagination
curl "http://localhost:5000/api/upload/data?page=2&limit=5"

# Combined
curl "http://localhost:5000/api/upload/data?desa=Beunot&search=Tani&page=1&limit=10"
```

### Expected Response
```json
{
  "success": true,
  "message": "Data retrieved successfully",
  "data": {
    "total": 3,
    "page": 1,
    "limit": 10,
    "totalPages": 1,
    "data": [
      {
        "id": 2,
        "nama": "UD. TANI MAKMUR",
        "nik": "11030420018500",
        "desa": "Beunot",
        "jenis": "Pertanian",
        "kerugian": 45000000,
        "kategori": "Berat",
        "status": "Perlu Verifikasi",
        "nikValidation": {
          "valid": false,
          "status": "Indikasi Pembulatan",
          "message": "NIK 11030420018500 berakhir dengan 00"
        }
      }
      // ... more records
    ]
  },
  "timestamp": "2026-01-25T21:07:27.552Z"
}
```

---

## 4. Get Unique Villages (Desa)

### Request
```
GET http://localhost:5000/api/upload/desa
```

### cURL
```bash
curl http://localhost:5000/api/upload/desa
```

### Expected Response
```json
{
  "success": true,
  "message": "Desa list retrieved",
  "data": [
    "Semua Desa",
    "Beunot",
    "Blang Awe",
    "Keude Bayu",
    "Pulo Blang",
    "Ulee Gampong"
  ],
  "timestamp": "2026-01-25T21:07:27.552Z"
}
```

---

## 5. Get Dataset Statistics

### Request
```
GET http://localhost:5000/api/upload/stats
```

### cURL
```bash
curl http://localhost:5000/api/upload/stats
```

### Expected Response
```json
{
  "success": true,
  "message": "Dataset statistics retrieved",
  "data": {
    "totalRecords": 8,
    "totalLoss": 405000000,
    "avgLoss": 50625000,
    "categoryCount": {
      "Berat": 3,
      "Sedang": 3,
      "Ringan": 2
    },
    "affectedVillages": 6,
    "nikValidation": {
      "valid": 6,
      "invalid": 2
    }
  },
  "timestamp": "2026-01-25T21:07:27.552Z"
}
```

---

## 6. Get AI Insights

### Request
```
GET http://localhost:5000/api/analysis/insights?desa=Beunot
```

### Query Parameters
| Parameter | Type | Description |
|-----------|------|-------------|
| desa | string | Filter by village (optional, default: 'Semua Desa') |

### cURL
```bash
# Get overall insights
curl http://localhost:5000/api/analysis/insights

# Get insights for specific village
curl "http://localhost:5000/api/analysis/insights?desa=Beunot"
```

### Expected Response
```json
{
  "success": true,
  "message": "Insights generated successfully",
  "data": {
    "summary": "Menampilkan 3 data UMKM di Beunot. Total kerugian mencapai Rp 165M.",
    "highlight": "⚠️ 1 UMKM kategori BERAT membutuhkan perhatian prioritas.",
    "action": "PRIORITAS: Fokus pada 1 UMKM berat di Beunot. Alokasikan bantuan modal untuk pemulihan aset.",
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
  },
  "timestamp": "2026-01-25T21:07:27.552Z"
}
```

---

## 7. Get Detailed Analysis Report

### Request
```
GET http://localhost:5000/api/analysis/report?desa=Beunot
```

### cURL
```bash
curl "http://localhost:5000/api/analysis/report?desa=Beunot"
```

### Expected Response
```json
{
  "success": true,
  "message": "Detailed analysis report generated",
  "data": {
    "totalData": 3,
    "totalKerugian": 165000000,
    "byCategory": {
      "Berat": 1,
      "Sedang": 1,
      "Ringan": 1
    },
    "byDesa": {
      "Beunot": {
        "count": 3,
        "total": 165000000,
        "avg": 55000000
      }
    },
    "byJenis": {
      "Jasa": {
        "count": 1,
        "total": 8500000
      },
      "Pertanian": {
        "count": 1,
        "total": 120000000
      },
      "Perdagangan": {
        "count": 1,
        "total": 36500000
      }
    },
    "topAffected": [
      {
        "nama": "TOKO BANGUNAN JAYA",
        "kerugian": 120000000,
        "desa": "Beunot",
        "kategori": "Berat"
      }
      // ... more top affected
    ],
    "statistik": {
      "total": 165000000,
      "mean": 55000000,
      "median": 36500000,
      "min": 8500000,
      "max": 120000000,
      "stdDev": 52500000
    }
  },
  "timestamp": "2026-01-25T21:07:27.552Z"
}
```

---

## 8. Get Metrics by Category

### Request
```
GET http://localhost:5000/api/analysis/by-category?desa=Beunot
```

### cURL
```bash
curl "http://localhost:5000/api/analysis/by-category?desa=Beunot"
```

### Expected Response
```json
{
  "success": true,
  "message": "Category metrics retrieved",
  "data": {
    "Berat": {
      "count": 1,
      "totalLoss": 120000000,
      "avgLoss": 120000000,
      "items": [
        {
          "id": 8,
          "nama": "TOKO BANGUNAN JAYA",
          "desa": "Beunot",
          "kerugian": 120000000
        }
      ]
    },
    "Sedang": {
      "count": 1,
      "totalLoss": 36500000,
      "avgLoss": 36500000,
      "items": [...]
    },
    "Ringan": {
      "count": 1,
      "totalLoss": 8500000,
      "avgLoss": 8500000,
      "items": [...]
    }
  },
  "timestamp": "2026-01-25T21:07:27.552Z"
}
```

---

## 9. Get Metrics by Village (Desa)

### Request
```
GET http://localhost:5000/api/analysis/by-desa
```

### cURL
```bash
curl http://localhost:5000/api/analysis/by-desa
```

### Expected Response
```json
{
  "success": true,
  "message": "Desa metrics retrieved",
  "data": {
    "Beunot": {
      "count": 3,
      "totalLoss": 165000000,
      "avgLoss": 55000000,
      "categories": {
        "Berat": 1,
        "Sedang": 1,
        "Ringan": 1
      }
    },
    "Blang Awe": {
      "count": 1,
      "totalLoss": 8500000,
      "avgLoss": 8500000,
      "categories": {
        "Berat": 0,
        "Sedang": 0,
        "Ringan": 1
      }
    }
    // ... more villages
  },
  "timestamp": "2026-01-25T21:07:27.552Z"
}
```

---

## 10. Get Metrics by Business Type (Jenis)

### Request
```
GET http://localhost:5000/api/analysis/by-jenis
```

### cURL
```bash
curl http://localhost:5000/api/analysis/by-jenis
```

### Expected Response
```json
{
  "success": true,
  "message": "Jenis metrics retrieved",
  "data": {
    "Kuliner": {
      "count": 2,
      "totalLoss": 40000000,
      "avgLoss": 20000000
    },
    "Pertanian": {
      "count": 1,
      "totalLoss": 45000000,
      "avgLoss": 45000000
    },
    "Jasa": {
      "count": 2,
      "totalLoss": 11000000,
      "avgLoss": 5500000
    },
    "Produksi": {
      "count": 1,
      "totalLoss": 12000000,
      "avgLoss": 12000000
    },
    "Perdagangan": {
      "count": 2,
      "totalLoss": 205000000,
      "avgLoss": 102500000
    }
  },
  "timestamp": "2026-01-25T21:07:27.552Z"
}
```

---

## 11. Clear Dataset

### Request
```
DELETE http://localhost:5000/api/upload/clear
```

### cURL
```bash
curl -X DELETE http://localhost:5000/api/upload/clear
```

### Expected Response
```json
{
  "success": true,
  "message": "Data cleared successfully",
  "data": {
    "clearedRecords": 8
  },
  "timestamp": "2026-01-25T21:07:27.552Z"
}
```

---

## Error Responses

### No Data Uploaded
```json
{
  "success": false,
  "message": "No data available for analysis",
  "timestamp": "2026-01-25T21:07:27.552Z"
}
```

### File Too Large
```json
{
  "success": false,
  "message": "File size too large",
  "timestamp": "2026-01-25T21:07:27.552Z"
}
```

### Invalid File Format
```json
{
  "success": false,
  "message": "File extension not allowed. Allowed: csv, xlsx",
  "timestamp": "2026-01-25T21:07:27.552Z"
}
```

### Route Not Found
```json
{
  "success": false,
  "message": "Route not found",
  "timestamp": "2026-01-25T21:07:27.552Z"
}
```

---

## Testing dengan Postman

1. **Buka Postman**
2. **Import requests** atau buat manual:
   - Health: GET http://localhost:5000/health
   - Upload: POST http://localhost:5000/api/upload (form-data: file)
   - Get Data: GET http://localhost:5000/api/upload/data
   - Get Insights: GET http://localhost:5000/api/analysis/insights
3. **Send request** dan lihat response

---

## Notes

- Semua timestamp dalam ISO 8601 format
- Rupiah diformat otomatis di response
- Pagination default: page 1, limit 10
- Max limit: 100 records per page
- Data cleared saat server restart (in-memory)

---

Generated: 2026-01-25
