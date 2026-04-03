import express from 'express';
import multer from 'multer';
import { analyzeImage } from '../controllers/analysisController.js';
import { getHistory, deleteHistory } from '../controllers/historyController.js';
import { chatWithAI } from '../controllers/chatController.js';
import { getStats } from '../controllers/adminController.js';

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});

const fileFilter = (req, file, cb) => {
  const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
  if (allowed.includes(file.mimetype)) cb(null, true);
  else cb(new Error('Only JPEG, PNG, and WEBP images are allowed'), false);
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
});

router.post('/upload', upload.single('image'), analyzeImage);
router.get('/history', getHistory);
router.delete('/history/:id', deleteHistory);
router.post('/chat', chatWithAI);
router.get('/admin/stats', getStats);

export default router;
