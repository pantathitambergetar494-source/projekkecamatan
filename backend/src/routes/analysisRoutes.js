import express from 'express';
import {
  getInsights,
  getAnalysisReport,
  getMetricsByCategory,
  getMetricsByDesa,
  getMetricsByJenis
} from '../controllers/analysisController.js';

const router = express.Router();

/**
 * GET /api/analysis/insights
 * Get AI insights and recommendations
 */
router.get('/insights', getInsights);

/**
 * GET /api/analysis/report
 * Get detailed analysis report
 */
router.get('/report', getAnalysisReport);

/**
 * GET /api/analysis/by-category
 * Get metrics breakdown by category (Ringan, Sedang, Berat)
 */
router.get('/by-category', getMetricsByCategory);

/**
 * GET /api/analysis/by-desa
 * Get metrics breakdown by village (desa)
 */
router.get('/by-desa', getMetricsByDesa);

/**
 * GET /api/analysis/by-jenis
 * Get metrics breakdown by business type (jenis)
 */
router.get('/by-jenis', getMetricsByJenis);

export default router;
