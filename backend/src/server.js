import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { initDatabase } from './services/dbService.js';
import tmdbRoutes from './routes/tmdbRoutes.js';
import bibliotecaRoutes from './routes/bibliotecaRoutes.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FRONTEND_PATH = path.resolve(__dirname, '../../frontend');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use(express.static(FRONTEND_PATH));

app.get('/api/status', (req, res) => {
    res.json({
        status: 'online',
        mensagem: 'Servidor da Biblioteca Audiovisual operante.'
    });
});

app.use('/api/tmdb', tmdbRoutes);
app.use('/api/biblioteca', bibliotecaRoutes);

app.use('/api', (req, res) => {
    res.status(404).json({
        erro: `Rota não encontrada: ${req.method} ${req.originalUrl}`
    });
});

app.get('*', (req, res) => {
    res.sendFile(path.join(FRONTEND_PATH, 'index.html'));
});

initDatabase()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`[Servidor] Rodando em: http://localhost:${PORT}`);
        });
    })
    .catch((error) => {
        console.error('[Banco] Falha ao inicializar o SQLite:', error);
        process.exit(1);
    });