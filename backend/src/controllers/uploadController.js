import { parseCSVBuffer, normalizeData, detectDuplicates, validateNIK } from '../utils/csvParser.js';
import { setCurrentDataset as syncAnalysisDataset } from './analysisController.js';

// In-memory storage (clear on restart)
let currentDataset = [];

/**
 * Upload dan parse CSV file
 */
export const uploadCSV = async (req, res, next) => {
  try {
    console.log('📁 Upload endpoint called');
    console.log('File info:', req.file ? { name: req.file.originalname, size: req.file.size, mimetype: req.file.mimetype } : 'NO FILE');
    console.log('Body:', req.body);

    if (!req.file) {
      console.log('❌ No file in request');
      return res.error('No file uploaded', 400);
    }

    console.log('✓ File received, parsing CSV...');
    // Parse CSV
    const { records, errors, total } = await parseCSVBuffer(req.file.buffer);
    console.log(`Parsed ${records.length} records, total: ${total}, errors: ${errors.length}`);

    if (records.length === 0) {
      console.log('❌ No records found in CSV');
      return res.error('Format CSV kosong atau tidak sesuai', 400, { errors });
    }

    // Normalize data
    const normalizedData = normalizeData(records);
    console.log(`✓ Normalized ${normalizedData.length} records`);

    // Detect duplicates
    const duplicates = detectDuplicates(normalizedData);
    console.log(`Detected ${duplicates.length} duplicates`);

    // Validate NIK for each record
    const dataWithNikValidation = normalizedData.map(item => ({
      ...item,
      nikValidation: validateNIK(item.nik)
    }));

    // Store in memory
    currentDataset = dataWithNikValidation;

    // Sync dataset to analysis controller for AI insights
    syncAnalysisDataset(dataWithNikValidation);

    console.log(`✅ Dataset stored in memory: ${currentDataset.length} records`);

    res.success(
      {
        totalRecords: total,
        processedRecords: records.length,
        duplicatesDetected: duplicates.length,
        errors,
        duplicates,
        data: currentDataset
      },
      `Berhasil memuat ${total} data UMKM`,
      200
    );
  } catch (error) {
    console.error('❌ Upload error:', error);
    next(error);
  }
};

/**
 * Get current dataset dengan filter dan search
 */
export const getFilteredData = async (req, res, next) => {
  try {
    const { desa, search, page = 1, limit = 10 } = req.query;

    let filtered = [...currentDataset];

    // Filter by desa
    if (desa && desa !== 'Semua Desa') {
      filtered = filtered.filter(d => d.desa === desa);
    }

    // Search
    if (search) {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter(d =>
        d.nama.toLowerCase().includes(searchLower) ||
        d.nik.includes(search) ||
        d.desa.toLowerCase().includes(searchLower)
      );
    }

    // Pagination
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.max(1, Math.min(100, parseInt(limit)));
    const totalPages = Math.ceil(filtered.length / limitNum);
    const start = (pageNum - 1) * limitNum;
    const paginatedData = filtered.slice(start, start + limitNum);

    res.success(
      {
        total: filtered.length,
        page: pageNum,
        limit: limitNum,
        totalPages,
        data: paginatedData
      },
      'Data retrieved successfully'
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Get unique desa list
 */
export const getUniqueDesa = async (req, res, next) => {
  try {
    const desaSet = new Set(currentDataset.map(d => d.desa));
    const desaList = ['Semua Desa', ...Array.from(desaSet).sort()];

    res.success(desaList, 'Desa list retrieved');
  } catch (error) {
    next(error);
  }
};

/**
 * Clear current dataset
 */
export const clearData = async (req, res, next) => {
  try {
    const count = currentDataset.length;
    currentDataset = [];

    res.success({ clearedRecords: count }, 'Data cleared successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Get dataset stats
 */
export const getDatasetStats = async (req, res, next) => {
  try {
    if (currentDataset.length === 0) {
      return res.success({
        totalRecords: 0,
        totalLoss: 0,
        avgLoss: 0,
        categoryCount: { Berat: 0, Sedang: 0, Ringan: 0 },
        affectedVillages: 0
      });
    }

    const stats = {
      totalRecords: currentDataset.length,
      totalLoss: currentDataset.reduce((acc, d) => acc + d.kerugian, 0),
      avgLoss: currentDataset.reduce((acc, d) => acc + d.kerugian, 0) / currentDataset.length,
      categoryCount: {
        Berat: currentDataset.filter(d => d.kategori === 'Berat').length,
        Sedang: currentDataset.filter(d => d.kategori === 'Sedang').length,
        Ringan: currentDataset.filter(d => d.kategori === 'Ringan').length
      },
      affectedVillages: new Set(currentDataset.map(d => d.desa)).size,
      nikValidation: {
        valid: currentDataset.filter(d => d.nikValidation?.valid).length,
        invalid: currentDataset.filter(d => !d.nikValidation?.valid).length
      }
    };

    res.success(stats, 'Dataset statistics retrieved');
  } catch (error) {
    next(error);
  }
};
