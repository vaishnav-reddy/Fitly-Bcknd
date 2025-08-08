import express from 'express';
import cors from 'cors';
import apiRoutes from './routes/api.js'; // ✅ Import your router

const app = express();
app.use(cors());
app.use(express.json());

// ✅ Register your API routes
app.use('/', apiRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
