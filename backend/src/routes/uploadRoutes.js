import express from 'express';
import multer from 'multer';
import { uploadCSV, getFilteredData, getUniqueDesa, clearData, getDatasetStats } from '../controllers/uploadController.js';
import { syncDataset } from '../controllers/analysisController.js';

const router = express.Router();

// Multer configuration
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE || 50 * 1024 * 1024) // 50MB
  },
  fileFilter: (req, file, cb) => {
    console.log(`Multer fileFilter: ${file.originalname}`);
    const allowedExtensions = ['csv'];
    const fileExtension = file.originalname.split('.').pop().toLowerCase();

    if (!allowedExtensions.includes(fileExtension)) {
      console.error(`File extension not allowed: ${fileExtension}`);
      return cb(new Error(`File harus CSV. Diterima: ${allowedExtensions.join(', ')}`));
    }

    cb(null, true);
  }
});

/**
 * POST /api/upload
 * Upload CSV file dan parse data
 */
router.post('/', upload.single('file'), uploadCSV);

/**
 * GET /api/upload/data
 * Get filtered data dengan pagination
 */
router.get('/data', getFilteredData);

/**
 * GET /api/upload/desa
 * Get list of unique desa
 */
router.get('/desa', getUniqueDesa);

/**
 * GET /api/upload/stats
 * Get dataset statistics
 */
router.get('/stats', getDatasetStats);

/**
 * DELETE /api/upload/clear
 * Clear current dataset
 */
router.delete('/clear', clearData);

export default router;
