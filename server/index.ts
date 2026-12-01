import 'dotenv/config';
import express, { Request, Response } from 'express';
import cors from 'cors';
import connectDB from './config/db';
import authRoutes from './routes/authRoutes';

const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret || jwtSecret === 'change_this_secret') {
  console.error('JWT_SECRET is missing or still set to the example value. Update server/.env');
  process.exit(1);
}

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req: Request, res: Response): void => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});
