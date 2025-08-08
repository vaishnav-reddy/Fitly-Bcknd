import express from 'express';
import multer from 'multer';
import { analyzeImage } from '../controllers/analysisController.js'; // ✅ Only using analyzeImage

const router = express.Router();

// ✅ Configure multer to save uploaded files in /uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

const upload = multer({ storage });

// ✅ Image upload and analysis (with recommendation in same controller)
router.post('/upload', upload.single('image'), analyzeImage);

// ❌ No need for /recommend anymore, since it's merged
// router.post('/recommend', getRecommendation);

export default router;
