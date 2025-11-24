import express from 'express';
import cors from 'cors';
import { whatsappRouter } from './routes/whatsapp.routes';

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

app.use('/whatsapp', whatsappRouter);

app.get('/', (req, res) => {
  res.json({ message: 'WhatsApp API - Online ✅' });
});

app.listen(PORT, () => {
  console.log(`🚀 API rodando em http://localhost:${PORT}`);
});
