import express from 'express';
import http from 'http';
import path from 'path';
import cors from 'cors';

import { config, __dirname } from './src/config/config.js';
import apiRouter from './src/routes/api.routes.js';
import { authenticateApiToken } from './src/middleware/auth.js';
import { apiErrorHandler } from './src/middleware/apiError.js';


// Definir la ruta de estáticos una sola vez para evitar inconsistencias
const relativePath = config.NODE_ENV === 'production' ? '../..' : '..';
const frontendPath = path.join(__dirname, relativePath, 'public');

/**
 * Configura y devuelve una instancia de la aplicación Express.
 * @returns {express.Application} La aplicación Express configurada.
 */
function configureApp(): express.Application {
	const app = express();
	
	app.use(cors());
	app.use(express.json());

	app.use((req, _res, next) => {
		console.log(`Request: ${req.method} ${req.originalUrl}`, { ip: req.ip });
		next();
	});

	return app;
}

const app = configureApp();

/**
 * Configura y devuelve un servidor HTTP con la aplicación Express.
 * @param {express.Application} app La aplicación Express.
 * @returns {http.Server} El servidor HTTP configurado.
 */
const server = http.createServer(app);


// Routes
app.use('/status', (_, res) => {
	res.status(200).json({ status: 'ACTIVE' });
});

app.use('/api/v1', authenticateApiToken, apiRouter);

app.use('/api', (_req, res) => {
	res.status(404).json({
		success: false,
		error: { code: 'NOT_FOUND', message: 'La ruta solicitada no existe.' },
	});
});

app.use(apiErrorHandler);
app.use(express.static(frontendPath));

app.get('/*path', (_, res) => {
	res.sendFile(path.join(frontendPath, 'index.html'));
});


async function startServer() {
	try {

		server.listen(config.PORT, () => {
			console.info(`Servidor escuchando en el puerto ${config.PORT}`);
		});
	} catch (error) {
		console.error(`Error fatal al iniciar el servidor: ${error instanceof Error ? error.message : error}`);
		process.exit(1);
	}
}

// Inicia el servidor
startServer();
