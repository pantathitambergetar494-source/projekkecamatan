import { generateInsights, generateDetailedAnalysis } from '../utils/analysisEngine.js';

// Reference to current dataset from upload controller
// In production, this would be from a database
let currentDataset = [];

/**
 * Set current dataset (called from upload controller)
 */
export const setCurrentDataset = (data) => {
  currentDataset = data;
};

/**
 * Get AI insights
 */
export const getInsights = async (req, res, next) => {
  try {
    const { desa = 'Semua Desa' } = req.query;

    if (currentDataset.length === 0) {
      return res.success({
        summary: 'Tidak ada data untuk dianalisis',
        highlight: 'Silakan unggah data CSV terlebih dahulu',
        action: 'Klik tombol Upload CSV untuk memulai',
        riskLevel: 'NONE'
      }, 'No data to analyze');
    }

    // Filter by desa if specified
    let filteredData = currentDataset;
    if (desa !== 'Semua Desa') {
      filteredData = currentDataset.filter(d => d.desa === desa);
    }

    const insights = generateInsights(filteredData, currentDataset, desa);

    res.success(insights, 'Insights generated successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Get detailed analysis report
 */
export const getAnalysisReport = async (req, res, next) => {
  try {
    const { desa = 'Semua Desa' } = req.query;

    if (currentDataset.length === 0) {
      return res.error('No data available for analysis', 400);
    }

    let analysisData = currentDataset;
    if (desa !== 'Semua Desa') {
      analysisData = currentDataset.filter(d => d.desa === desa);
    }

    if (analysisData.length === 0) {
      return res.error(`No data found for desa: ${desa}`, 404);
    }

    const analysis = generateDetailedAnalysis(analysisData);

    res.success(analysis, 'Detailed analysis report generated');
  } catch (error) {
    next(error);
  }
};

/**
 * Get metrics by category
 */
export const getMetricsByCategory = async (req, res, next) => {
  try {
    const { desa = 'Semua Desa' } = req.query;

    let analysisData = currentDataset;
    if (desa !== 'Semua Desa') {
      analysisData = currentDataset.filter(d => d.desa === desa);
    }

    const categoryMetrics = {
      Berat: {
        count: 0,
        totalLoss: 0,
        avgLoss: 0,
        items: []
      },
      Sedang: {
        count: 0,
        totalLoss: 0,
        avgLoss: 0,
        items: []
      },
      Ringan: {
        count: 0,
        totalLoss: 0,
        avgLoss: 0,
        items: []
      }
    };

    analysisData.forEach(d => {
      const category = d.kategori;
      categoryMetrics[category].count += 1;
      categoryMetrics[category].totalLoss += d.kerugian;
      categoryMetrics[category].items.push({
        id: d.id,
        nama: d.nama,
        desa: d.desa,
        kerugian: d.kerugian
      });
    });

    // Calculate avg
    Object.keys(categoryMetrics).forEach(key => {
      if (categoryMetrics[key].count > 0) {
        categoryMetrics[key].avgLoss = categoryMetrics[key].totalLoss / categoryMetrics[key].count;
      }
    });

    res.success(categoryMetrics, 'Category metrics retrieved');
  } catch (error) {
    next(error);
  }
};

/**
 * Get metrics by desa
 */
export const getMetricsByDesa = async (req, res, next) => {
  try {
    if (currentDataset.length === 0) {
      return res.success({}, 'No data to analyze');
    }

    const desaMetrics = {};

    currentDataset.forEach(d => {
      if (!desaMetrics[d.desa]) {
        desaMetrics[d.desa] = {
          count: 0,
          totalLoss: 0,
          avgLoss: 0,
          categories: { Berat: 0, Sedang: 0, Ringan: 0 }
        };
      }
      desaMetrics[d.desa].count += 1;
      desaMetrics[d.desa].totalLoss += d.kerugian;
      desaMetrics[d.desa].categories[d.kategori] += 1;
    });

    // Calculate avg
    Object.keys(desaMetrics).forEach(key => {
      desaMetrics[key].avgLoss = desaMetrics[key].totalLoss / desaMetrics[key].count;
    });

    res.success(desaMetrics, 'Desa metrics retrieved');
  } catch (error) {
    next(error);
  }
};

/**
 * Get metrics by jenis (business type)
 */
export const getMetricsByJenis = async (req, res, next) => {
  try {
    if (currentDataset.length === 0) {
      return res.success({}, 'No data to analyze');
    }

    const jenisMetrics = {};

    currentDataset.forEach(d => {
      if (!jenisMetrics[d.jenis]) {
        jenisMetrics[d.jenis] = {
          count: 0,
          totalLoss: 0,
          avgLoss: 0
        };
      }
      jenisMetrics[d.jenis].count += 1;
      jenisMetrics[d.jenis].totalLoss += d.kerugian;
    });

    // Calculate avg
    Object.keys(jenisMetrics).forEach(key => {
      jenisMetrics[key].avgLoss = jenisMetrics[key].totalLoss / jenisMetrics[key].count;
    });

    res.success(jenisMetrics, 'Jenis metrics retrieved');
  } catch (error) {
    next(error);
  }
};

/**
 * Update dataset reference (called after upload)
 */
export const syncDataset = (data) => {
  currentDataset = data;
};
