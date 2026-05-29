import express from 'express';
import cors from 'cors';
import path from 'path';
import { env } from './config/env';
import routes from './routes';
import { errorHandler, notFound } from './middleware/error.middleware';

const app = express();

// CORS — permite cualquier origen en LAN; restringir en producción si se requiere
app.use(cors({ origin: '*' }));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir imágenes subidas
app.use('/uploads', express.static(path.resolve(env.uploadsDir)));

// Rutas de estado básicas
app.get('/', (_req, res) => {
	res.json({
		success: true,
		message: 'API Tiendita Mágica activa',
		apiBase: '/api',
		health: '/health',
	});
});

app.get('/health', (_req, res) => {
	res.json({ success: true, status: 'ok' });
});

// API
app.use('/api', routes);

// 404 y manejo de errores
app.use(notFound);
app.use(errorHandler);

export default app;
