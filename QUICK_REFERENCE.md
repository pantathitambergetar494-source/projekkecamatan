# 🚀 QUICK REFERENCE CARD

## Start Server

```bash
cd backend
npm start
```
✅ Server: `http://localhost:5000`

---

## API Base URL

```
http://localhost:5000/api
```

---

## Main Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/upload` | Upload CSV file |
| GET | `/upload/data` | Get filtered data |
| GET | `/upload/desa` | Get villages |
| GET | `/upload/stats` | Get statistics |
| GET | `/analysis/insights` | Get AI insights |
| GET | `/analysis/report` | Get full report |
| GET | `/analysis/by-category` | Metrics by category |
| GET | `/analysis/by-desa` | Metrics by desa |
| GET | `/analysis/by-jenis` | Metrics by type |

---

## Test Commands

```bash
# Health
curl http://localhost:5000/health

# Upload
curl -X POST http://localhost:5000/api/upload \
  -F "file=@data.csv"

# Get data
curl http://localhost:5000/api/upload/data

# Get insights
curl http://localhost:5000/api/analysis/insights
```

---

## Environment Config

File: `backend/.env`

```env
NODE_ENV=development
PORT=5000
CORS_ORIGIN=http://localhost:3000,http://localhost:5173
MAX_FILE_SIZE=10485760
```

---

## Frontend Integration

```javascript
const API_BASE = 'http://localhost:5000/api';

// Upload
fetch(`${API_BASE}/upload`, { method: 'POST', body: formData })

// Get data
fetch(`${API_BASE}/upload/data?desa=${desa}&search=${search}`)

// Get insights
fetch(`${API_BASE}/analysis/insights?desa=${desa}`)
```

---

## Query Parameters

### Upload Data
- `desa` - Filter by village
- `search` - Search term
- `page` - Page number (default: 1)
- `limit` - Records per page (default: 10)

### Analysis
- `desa` - Filter by village (default: 'Semua Desa')

---

## CSV Format

| No | Nama | NIK | Desa | Jenis | Kerugian |
|----|------|-----|------|-------|---------|
| 1 | Usaha ABC | 1103045506900001 | Beunot | Kuliner | 15000000 |

---

## Files Reference

| File | Purpose |
|------|---------|
| `SELESAI.md` | Full summary |
| `INTEGRATION_GUIDE.md` | Frontend integration |
| `API_TESTING_GUIDE.md` | API testing examples |
| `BACKEND_SUMMARY.md` | Backend overview |
| `backend/README.md` | Backend docs |
| `TODO_CHECKLIST.md` | Progress checklist |

---

## Troubleshoot

| Issue | Solution |
|-------|----------|
| Port in use | `PORT=5001 npm start` |
| CORS error | Update `.env` CORS_ORIGIN |
| CSV not reading | Check format (columns must match) |
| File too large | Max 10MB |
| Server won't start | Check Node.js v14+ |

---

## Status

✅ Backend ready
✅ All endpoints working
✅ AI insights enabled
✅ Documentation complete
✅ Testing guide available

---

Created: 2026-01-25
