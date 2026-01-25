import Papa from 'papaparse';
import Busboy from 'busboy';

// Validation functions
const validateNIK = (nik) => {
  const nikStr = String(nik).trim();

  if (nikStr.length > 16) {
    return { valid: false, status: 'Kelebihan Digit', message: `NIK ${nikStr} memiliki lebih dari 16 digit` };
  }

  if (nikStr.length < 16 && nikStr !== '-') {
    return { valid: false, status: 'Format Tidak Standar', message: `NIK ${nikStr} kurang dari 16 digit` };
  }

  if (nikStr.endsWith('00')) {
    return { valid: false, status: 'Indikasi Pembulatan', message: `NIK ${nikStr} berakhir dengan 00 (kemungkinan pembulatan Excel)` };
  }

  if (nikStr.length === 16) {
    return { valid: true, status: 'Valid' };
  }

  return { valid: false, status: 'Format Tidak Standar' };
};

const categorizeLoss = (amount) => {
  if (amount > 50000000) return 'Berat';
  if (amount > 10000000) return 'Sedang';
  return 'Ringan';
};

const classifySector = (sector) => {
  if (!sector) return 'Lainnya';

  const sectorLower = sector.toLowerCase().trim();

  if (sectorLower.includes('perdagangan') || sectorLower.includes('toko') ||
      sectorLower.includes('kedai') || sectorLower.includes('warung')) {
    return 'Perdagangan';
  }

  if (sectorLower.includes('kuliner') || sectorLower.includes('nasi') ||
      sectorLower.includes('kopi') || sectorLower.includes('kue') ||
      sectorLower.includes('makanan') || sectorLower.includes('roti') ||
      sectorLower.includes('food') || sectorLower.includes('dessert') ||
      sectorLower.includes('ternak ayam') || sectorLower.includes('peternakan') ||
      sectorLower.includes('jualan kopi') || sectorLower.includes('kebon')) {
    return 'Kuliner & Makanan';
  }

  if (sectorLower.includes('jasa') || sectorLower.includes('bengkel') ||
      sectorLower.includes('salon') || sectorLower.includes('pangkas') ||
      sectorLower.includes('jahit') || sectorLower.includes('laundry') ||
      sectorLower.includes('menjahit') || sectorLower.includes('potong rambut')) {
    return 'Jasa & Servis';
  }

  if (sectorLower.includes('pertanian') || sectorLower.includes('tani') ||
      sectorLower.includes('peternakan') || sectorLower.includes('ternak') ||
      sectorLower.includes('perkebunan') || sectorLower.includes('tambak')) {
    return 'Pertanian & Peternakan';
  }

  if (sectorLower.includes('produksi') || sectorLower.includes('kerajinan') ||
      sectorLower.includes('industri') || sectorLower.includes('konveksi') ||
      sectorLower.includes('garmen') || sectorLower.includes('tenun')) {
    return 'Produksi & Manufaktur';
  }

  if (sectorLower.includes('penjualan') || sectorLower.includes('retail')) {
    return 'Retail & Penjualan';
  }

  return 'Lainnya';
};

const autoDetectColumns = (headers) => {
  const mapping = {
    nama: null,
    nik: null,
    desa: null,
    jenis: null,
    kerugian: null,
    sektor: null,
    status: null
  };

  const namaPatterns = ['nama pelaku usaha', 'nama pelaku', 'nama usaha', 'nama', 'usaha'];
  const nikPatterns = ['nik', 'nomor nik', 'id number'];
  const desaPatterns = ['desa/kelurahan', 'desa', 'kelurahan', 'village'];
  const jenisPatterns = ['sektor usaha', 'jenis usaha', 'sektor', 'jenis', 'industri'];
  const kerugianPatterns = ['perkiraan kerugian', 'perkiraan  kerugian', 'kerugian', 'jumlah kerugian', 'nominal kerugian'];
  const statusPatterns = ['dampak thd operasional', 'dampak', 'status', 'kondisi'];

  headers.forEach(header => {
    const h = header.toLowerCase().trim();

    if (!mapping.nama) {
      for (let p of namaPatterns) {
        if (h.includes(p) || p.includes(h)) {
          mapping.nama = header;
          break;
        }
      }
    }

    if (!mapping.nik) {
      for (let p of nikPatterns) {
        if (h.includes(p) || p.includes(h)) {
          mapping.nik = header;
          break;
        }
      }
    }

    if (!mapping.desa) {
      for (let p of desaPatterns) {
        if (h.includes(p) || p.includes(h)) {
          mapping.desa = header;
          break;
        }
      }
    }

    if (!mapping.jenis) {
      for (let p of jenisPatterns) {
        if (h.includes(p) || p.includes(h)) {
          mapping.jenis = header;
          break;
        }
      }
    }

    if (!mapping.kerugian) {
      for (let p of kerugianPatterns) {
        if (h.includes(p) || p.includes(h)) {
          mapping.kerugian = header;
          break;
        }
      }
    }

    if (!mapping.status) {
      for (let p of statusPatterns) {
        if (h.includes(p) || p.includes(h)) {
          mapping.status = header;
          break;
        }
      }
    }
  });

  // Fallbacks
  if (!mapping.nama) {
    for (let h of headers) {
      if (h.toLowerCase().includes('nama')) {
        mapping.nama = h;
        break;
      }
    }
  }

  if (!mapping.kerugian) {
    for (let h of headers) {
      if (h.toLowerCase().includes('kerugian') || h.toLowerCase().includes('dampak')) {
        mapping.kerugian = h;
        break;
      }
    }
  }

  if (!mapping.nama) mapping.nama = headers[0];
  if (!mapping.kerugian) mapping.kerugian = headers[headers.length - 1];

  if (!mapping.desa) {
    for (let h of headers) {
      if (h.toLowerCase().includes('desa') || h.toLowerCase().includes('kelurahan')) {
        mapping.desa = h;
        break;
      }
    }
  }
  if (!mapping.jenis) {
    for (let h of headers) {
      if (h.toLowerCase().includes('sektor') || h.toLowerCase().includes('jenis')) {
        mapping.jenis = h;
        break;
      }
    }
  }
  if (!mapping.nik) {
    for (let h of headers) {
      if (h.toLowerCase().includes('nik')) {
        mapping.nik = h;
        break;
      }
    }
  }

  return mapping;
};

const parseKerugian = (value) => {
  if (!value || value === '-' || value === '') return 0;

  const str = String(value)
    .toLowerCase()
    .replace(/rp/g, '')
    .replace(/\s+/g, '')
    .replace(/\./g, '')
    .replace(/,/g, '')
    .trim();

  return Math.max(0, parseInt(str) || 0);
};

const formatKerugian = (amount) => {
  if (amount >= 1000000) {
    const juta = Math.round(amount / 1000000 * 10) / 10;
    return `Rp ${juta}jt (${(amount / 1000).toFixed(0)}K)`;
  }
  if (amount >= 1000) {
    const ribu = Math.round(amount / 1000);
    return `Rp ${ribu}rb (dalam ribuan rupiah)`;
  }
  return `Rp ${amount}`;
};

const parseCSVText = (csvText) => {
  return new Promise((resolve, reject) => {
    if (!csvText || csvText.trim().length === 0) {
      return resolve({ records: [], errors: ['File is empty'], total: 0 });
    }

    Papa.parse(csvText, {
      header: true,
      dynamicTyping: false,
      skipEmptyLines: true,
      transformHeader: (h) => h.toLowerCase().trim(),
      complete: (parseResults) => {
        const records = [];
        const errors = [];
        let columnMapping = null;

        parseResults.data.forEach((row, rowIndex) => {
          try {
            if (!row || Object.keys(row).length === 0) return;

            if (!columnMapping) {
              columnMapping = autoDetectColumns(Object.keys(row));
              if (!columnMapping.nama || !columnMapping.kerugian) {
                const error = `Kolom wajib 'nama' dan 'kerugian' tidak ditemukan. Kolom terdeteksi: ${Object.keys(row).join(', ')}`;
                errors.push({ row: rowIndex + 1, error });
                throw new Error(error);
              }
            }

            const namaValue = row[columnMapping.nama];
            const kerugianValue = row[columnMapping.kerugian];

            if (!namaValue || !kerugianValue) return;

            const kerugianParsed = parseKerugian(kerugianValue);
            if (kerugianParsed === 0) return;

            const kerugianFormatted = formatKerugian(kerugianParsed);
            const rawSektor = String(row[columnMapping.jenis] || row[columnMapping.sektor] || 'Lainnya').trim();
            const classifiedSektor = classifySector(rawSektor);

            const data = {
              id: records.length + 1,
              nama: String(namaValue).toUpperCase().trim(),
              nik: String(row[columnMapping.nik] || '-').replace(/'/g, '').replace(/[^0-9]/g, '').trim() || '-',
              desa: String(row[columnMapping.desa] || 'Lainnya').trim(),
              jenis: classifiedSektor,
              kerugian: kerugianParsed,
              kerugianFormatted: kerugianFormatted,
              status: String(row[columnMapping.status] || 'Perlu Verifikasi').trim(),
              kategori: categorizeLoss(kerugianParsed),
              nikValidation: validateNIK(row[columnMapping.nik] || '-')
            };

            records.push(data);
          } catch (rowError) {
            errors.push({
              row: rowIndex + 2,
              error: rowError.message
            });
          }
        });

        resolve({ records, errors, total: records.length });
      },
      error: (parseError) => {
        reject(parseError);
      }
    });
  });
};

// Parse multipart form data
const parseMultipartForm = (event) => {
  return new Promise((resolve, reject) => {
    const contentType = event.headers['content-type'] || event.headers['Content-Type'];

    if (!contentType || !contentType.includes('multipart/form-data')) {
      return reject(new Error('Content-Type must be multipart/form-data'));
    }

    const busboy = Busboy({ headers: { 'content-type': contentType } });
    const fileData = [];
    let fileName = '';

    busboy.on('file', (fieldname, file, info) => {
      fileName = info.filename;
      file.on('data', (data) => {
        fileData.push(data);
      });
    });

    busboy.on('finish', () => {
      if (fileData.length === 0) {
        return reject(new Error('No file uploaded'));
      }
      const buffer = Buffer.concat(fileData);
      resolve({ buffer, fileName });
    });

    busboy.on('error', (err) => {
      reject(err);
    });

    // Handle base64 encoded body from API Gateway
    const body = event.isBase64Encoded
      ? Buffer.from(event.body, 'base64')
      : event.body;

    busboy.end(body);
  });
};

export const handler = async (event, context) => {
  // CORS headers
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json'
  };

  // Handle preflight request
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 204,
      headers,
      body: ''
    };
  }

  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ success: false, message: 'Method not allowed' })
    };
  }

  try {
    // Parse multipart form data
    const { buffer, fileName } = await parseMultipartForm(event);

    // Check file extension
    if (!fileName.toLowerCase().endsWith('.csv')) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ success: false, message: 'Only CSV files are allowed' })
      };
    }

    // Parse CSV
    const csvText = buffer.toString('utf-8');
    const { records, errors, total } = await parseCSVText(csvText);

    if (records.length === 0) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({
          success: false,
          message: 'Format CSV kosong atau tidak sesuai',
          errors
        })
      };
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        success: true,
        message: `Berhasil memuat ${total} data UMKM`,
        data: {
          totalRecords: total,
          processedRecords: records.length,
          duplicatesDetected: 0,
          errors,
          data: records
        }
      })
    };
  } catch (error) {
    console.error('Upload error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        success: false,
        message: error.message || 'Internal server error'
      })
    };
  }
};
