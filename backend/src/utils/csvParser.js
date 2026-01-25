import Papa from 'papaparse';
import Joi from 'joi';

// Validation schemas
const umkmDataSchema = Joi.object({
  nama: Joi.string().required().max(100),
  nik: Joi.string().required(),
  desa: Joi.string().required().max(100),
  jenis: Joi.string().required().max(50),
  kerugian: Joi.number().required().min(0),
  kerugianFormatted: Joi.string().required(),
  kategori: Joi.string().valid('Ringan', 'Sedang', 'Berat'),
  status: Joi.string().default('Perlu Verifikasi')
});

/**
 * Validate NIK format
 */
export const validateNIK = (nik) => {
  const nikStr = String(nik).trim();
  
  // Check length
  if (nikStr.length > 16) {
    return { valid: false, status: 'Kelebihan Digit', message: `NIK ${nikStr} memiliki lebih dari 16 digit` };
  }
  
  if (nikStr.length < 16 && nikStr !== '-') {
    return { valid: false, status: 'Format Tidak Standar', message: `NIK ${nikStr} kurang dari 16 digit` };
  }

  // Check if ends with 00 (Excel rounding indicator)
  if (nikStr.endsWith('00')) {
    return { valid: false, status: 'Indikasi Pembulatan', message: `NIK ${nikStr} berakhir dengan 00 (kemungkinan pembulatan Excel)` };
  }

  // Valid
  if (nikStr.length === 16) {
    return { valid: true, status: 'Valid' };
  }

  return { valid: false, status: 'Format Tidak Standar' };
};

/**
 * Categorize loss amount
 */
export const categorizeLoss = (amount) => {
  if (amount > 50000000) return 'Berat';
  if (amount > 10000000) return 'Sedang';
  return 'Ringan';
};

/**
 * Classify sector into main categories for better visualization
 */
export const classifySector = (sector) => {
  if (!sector) return 'Lainnya';
  
  const sectorLower = sector.toLowerCase().trim();
  
  // Perdagangan
  if (sectorLower.includes('perdagangan') || sectorLower.includes('toko') || 
      sectorLower.includes('kedai') || sectorLower.includes('warung')) {
    return 'Perdagangan';
  }
  
  // Kuliner/Makanan
  if (sectorLower.includes('kuliner') || sectorLower.includes('nasi') || 
      sectorLower.includes('kopi') || sectorLower.includes('kue') || 
      sectorLower.includes('makanan') || sectorLower.includes('roti') ||
      sectorLower.includes('food') || sectorLower.includes('dessert') ||
      sectorLower.includes('ternak ayam') || sectorLower.includes('peternakan') ||
      sectorLower.includes('jualan kopi') || sectorLower.includes('kebon')) {
    return 'Kuliner & Makanan';
  }
  
  // Jasa
  if (sectorLower.includes('jasa') || sectorLower.includes('bengkel') || 
      sectorLower.includes('salon') || sectorLower.includes('pangkas') ||
      sectorLower.includes('jahit') || sectorLower.includes('laundry') ||
      sectorLower.includes('menjahit') || sectorLower.includes('potong rambut')) {
    return 'Jasa & Servis';
  }
  
  // Pertanian & Peternakan
  if (sectorLower.includes('pertanian') || sectorLower.includes('tani') || 
      sectorLower.includes('peternakan') || sectorLower.includes('ternak') ||
      sectorLower.includes('perkebunan') || sectorLower.includes('tambak')) {
    return 'Pertanian & Peternakan';
  }
  
  // Produksi & Manufaktur
  if (sectorLower.includes('produksi') || sectorLower.includes('kerajinan') || 
      sectorLower.includes('industri') || sectorLower.includes('konveksi') ||
      sectorLower.includes('garmen') || sectorLower.includes('tenun')) {
    return 'Produksi & Manufaktur';
  }
  
  // Retail/Penjualan
  if (sectorLower.includes('penjualan') || sectorLower.includes('retail')) {
    return 'Retail & Penjualan';
  }
  
  return 'Lainnya';
};

/**
 * Parse CSV file and return array of UMKM data
 * Supports flexible column names and various encodings
 */
export const parseCSVBuffer = (buffer) => {
  return new Promise((resolve, reject) => {
    try {
      // Convert buffer to string
      const csvText = buffer.toString('utf-8');
      console.log(`📄 CSV text length: ${csvText.length} bytes`);
      
      if (!csvText || csvText.trim().length === 0) {
        console.error('❌ CSV file is empty');
        return resolve({ records: [], errors: ['File is empty'], total: 0 });
      }

      // Parse CSV using PapaParse
      const results = Papa.parse(csvText, {
        header: true,
        dynamicTyping: false,
        skipEmptyLines: true,
        transformHeader: (h) => h.toLowerCase().trim(),
        transformData: (val) => String(val || '').trim(),
        encoding: 'UTF-8',
        complete: (parseResults) => {
          const records = [];
          const errors = [];
          let columnMapping = null;

          console.log(`📊 Total rows parsed: ${parseResults.data.length}`);
          console.log(`📋 Headers detected: ${JSON.stringify(Object.keys(parseResults.data[0] || {}))}`);

          // Process each row
          parseResults.data.forEach((row, rowIndex) => {
            try {
              // Skip header row and empty rows
              if (!row || Object.keys(row).length === 0) return;

              // Auto-detect columns on first data row
              if (!columnMapping) {
                columnMapping = autoDetectColumns(Object.keys(row));
                console.log(`✅ Column mapping established:`, columnMapping);

                // Validate required columns exist
                if (!columnMapping.nama || !columnMapping.kerugian) {
                  const error = `Kolom wajib 'nama' dan 'kerugian' tidak ditemukan. Kolom terdeteksi: ${Object.keys(row).join(', ')}`;
                  console.error('❌', error);
                  errors.push({ row: rowIndex + 1, error });
                  throw new Error(error);
                }
              }

              // Extract values
              const namaValue = row[columnMapping.nama];
              const kerugianValue = row[columnMapping.kerugian];

              // Skip empty required fields
              if (!namaValue || !kerugianValue) {
                console.log(`⊘ Row ${rowIndex + 2}: Missing nama or kerugian, skipping`);
                return;
              }

              // Parse kerugian
              const kerugianParsed = parseKerugian(kerugianValue);
              if (kerugianParsed === 0) {
                console.log(`⊘ Row ${rowIndex + 2}: Zero kerugian, skipping`);
                return;
              }

              // Format kerugian for display
              const kerugianFormatted = formatKerugian(kerugianParsed);

              // Get raw sector and classify it
              const rawSektor = String(row[columnMapping.jenis] || row[columnMapping.sektor] || 'Lainnya').trim();
              const classifiedSektor = classifySector(rawSektor);

              // Build data object
              const data = {
                nama: String(namaValue).toUpperCase().trim(),
                nik: String(row[columnMapping.nik] || '-').replace(/'/g, '').replace(/[^0-9]/g, '').trim() || '-',
                desa: String(row[columnMapping.desa] || 'Lainnya').trim(),
                jenis: classifiedSektor,
                kerugian: kerugianParsed,
                kerugianFormatted: kerugianFormatted,
                status: String(row[columnMapping.status] || 'Perlu Verifikasi').trim(),
                kategori: categorizeLoss(kerugianParsed)
              };

              // Validate
              const { error: validationError, value: validatedData } = umkmDataSchema.validate(data, { 
                abortEarly: false,
                stripUnknown: true
              });

              if (validationError) {
                errors.push({
                  row: rowIndex + 2,
                  nama: data.nama,
                  messages: validationError.details.map(d => d.message)
                });
                console.warn(`⚠ Row ${rowIndex + 2} validation failed:`, validationError.message);
              } else {
                records.push({
                  id: records.length + 1,
                  ...validatedData
                });
                if (records.length <= 3) console.log(`✓ Row ${rowIndex + 2} parsed:`, validatedData.nama, `(Rp${validatedData.kerugian.toLocaleString('id-ID')})`);
              }
            } catch (rowError) {
              errors.push({
                row: rowIndex + 2,
                error: rowError.message
              });
              console.error(`❌ Row ${rowIndex + 2} error:`, rowError.message);
            }
          });

          console.log(`\n🎉 PARSING COMPLETE:`);
          console.log(`   ✅ Valid records: ${records.length}`);
          console.log(`   ❌ Errors: ${errors.length}`);
          console.log(`   📊 Total processed: ${records.length + errors.length}`);

          resolve({ records, errors, total: records.length });
        },
        error: (parseError) => {
          console.error('❌ PapaParse error:', parseError);
          reject(parseError);
        }
      });

    } catch (err) {
      console.error('❌ Buffer parsing error:', err.message);
      reject(err);
    }
  });
};

/**
 * Auto-detect column names from CSV headers
 * Supports various naming conventions
 */
const autoDetectColumns = (headers) => {
  console.log('📋 Available headers:', headers);
  
  const mapping = {
    nama: null,
    nik: null,
    desa: null,
    jenis: null,
    kerugian: null,
    sektor: null,
    status: null
  };

  // Pattern sets for flexible column matching
  const namaPatterns = [
    'nama pelaku usaha',
    'nama pelaku',
    'nama usaha',
    'nama',
    'usaha'
  ];
  
  const nikPatterns = [
    'nik',
    'nomor nik',
    'id number'
  ];
  
  const desaPatterns = [
    'desa/kelurahan',
    'desa',
    'kelurahan',
    'village'
  ];
  
  const jenisPatterns = [
    'sektor usaha',
    'jenis usaha',
    'sektor',
    'jenis',
    'industri'
  ];
  
  const kerugianPatterns = [
    'perkiraan kerugian',
    'perkiraan  kerugian',
    'kerugian',
    'jumlah kerugian',
    'nominal kerugian'
  ];
  
  const statusPatterns = [
    'dampak thd operasional',
    'dampak',
    'status',
    'kondisi'
  ];

  // First pass: exact and close matches
  headers.forEach(header => {
    const h = header.toLowerCase().trim();
    
    if (!mapping.nama) {
      for (let p of namaPatterns) {
        if (h.includes(p) || p.includes(h)) {
          mapping.nama = header;
          console.log(`  ✓ Nama column: "${header}"`);
          break;
        }
      }
    }
    
    if (!mapping.nik) {
      for (let p of nikPatterns) {
        if (h.includes(p) || p.includes(h)) {
          mapping.nik = header;
          console.log(`  ✓ NIK column: "${header}"`);
          break;
        }
      }
    }
    
    if (!mapping.desa) {
      for (let p of desaPatterns) {
        if (h.includes(p) || p.includes(h)) {
          mapping.desa = header;
          console.log(`  ✓ Desa column: "${header}"`);
          break;
        }
      }
    }
    
    if (!mapping.jenis) {
      for (let p of jenisPatterns) {
        if (h.includes(p) || p.includes(h)) {
          mapping.jenis = header;
          console.log(`  ✓ Jenis/Sektor column: "${header}"`);
          break;
        }
      }
    }
    
    if (!mapping.kerugian) {
      for (let p of kerugianPatterns) {
        if (h.includes(p) || p.includes(h)) {
          mapping.kerugian = header;
          console.log(`  ✓ Kerugian column: "${header}"`);
          break;
        }
      }
    }
    
    if (!mapping.status) {
      for (let p of statusPatterns) {
        if (h.includes(p) || p.includes(h)) {
          mapping.status = header;
          console.log(`  ✓ Status column: "${header}"`);
          break;
        }
      }
    }
  });

  // Fallback: use column position if not found
  if (!mapping.nama) {
    for (let h of headers) {
      if (h.toLowerCase().includes('nama')) {
        mapping.nama = h;
        console.log(`  ⚠ Nama (fallback): "${h}"`);
        break;
      }
    }
  }
  
  if (!mapping.kerugian) {
    for (let h of headers) {
      if (h.toLowerCase().includes('kerugian') || h.toLowerCase().includes('dampak')) {
        mapping.kerugian = h;
        console.log(`  ⚠ Kerugian (fallback): "${h}"`);
        break;
      }
    }
  }

  // Last resort: position-based
  if (!mapping.nama) {
    mapping.nama = headers[0];
    console.log(`  ⚠⚠ Nama (position-based): "${headers[0]}"`);
  }
  if (!mapping.kerugian) {
    mapping.kerugian = headers[headers.length - 1];
    console.log(`  ⚠⚠ Kerugian (position-based): "${headers[headers.length - 1]}"`);
  }
  if (!mapping.desa) {
    for (let h of headers) {
      if (h.toLowerCase().includes('desa') || h.toLowerCase().includes('kelurahan')) {
        mapping.desa = h;
        console.log(`  ⚠ Desa (fallback): "${h}"`);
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

  console.log('Final column mapping:', mapping);
  return mapping;
};

/**
 * Parse kerugian value (handle Rp format, commas, spaces)
 * Format: "Rp5,000,000" or " Rp5,000,000 " or "5,000,000"
 */
const parseKerugian = (value) => {
  if (!value || value === '-' || value === '') return 0;
  
  const str = String(value)
    .toLowerCase()
    .replace(/rp/g, '')           // Remove 'Rp' prefix
    .replace(/\s+/g, '')          // Remove all spaces
    .replace(/\./g, '')           // Remove thousands separator (.)
    .replace(/,/g, '')            // Remove thousands separator (,) - NOT convert to dot
    .trim();
  
  const parsed = parseInt(str) || 0;
  
  if (parsed > 0) {
    console.log(`  → Kerugian: "${value}" = Rp${parsed.toLocaleString('id-ID')}`);
  }
  
  return Math.max(0, parsed);
};

/**
 * Format kerugian for display (abbreviated with thousands notation)
 */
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

/**
 * Detect duplicates in data
 */
export const detectDuplicates = (dataArray) => {
  const seen = new Map();
  const duplicates = [];

  dataArray.forEach((item, index) => {
    const key = `${item.nik}-${item.nama}`;
    
    if (seen.has(key)) {
      duplicates.push({
        originalIndex: seen.get(key),
        duplicateIndex: index,
        nik: item.nik,
        nama: item.nama
      });
    } else {
      seen.set(key, index);
    }
  });

  return duplicates;
};

/**
 * Clean and normalize data
 */
export const normalizeData = (dataArray) => {
  return dataArray.map(item => ({
    ...item,
    nama: item.nama.trim().toUpperCase(),
    desa: item.desa.trim(),
    jenis: item.jenis.trim(),
    nik: String(item.nik).trim()
  }));
};
