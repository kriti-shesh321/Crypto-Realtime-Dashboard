import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import authRoutes from './routes/auth';
import priceRoutes from './routes/prices';
import alertsRoutes from './routes/alerts';
import createDevRouter from './routes/dev';
import { initSockets } from './sockets';
import { startPricePoller } from "./services/pricePoller";
import { ClientToServerEvents, ServerToClientEvents } from "./types/types";

const PORT = process.env.PORT || 8000;

const app = express();
app.use(express.json());
app.use(cors());
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/prices', priceRoutes);
app.use('/api/v1/alerts', alertsRoutes);

const server = http.createServer(app);
const io = new Server<ClientToServerEvents, ServerToClientEvents>(server, { cors: { origin: '*' } });
initSockets(io);

const symbols = ['bitcoin', 'ethereum', 'litecoin'];
// running the poller on startup
startPricePoller(io, symbols);

app.use('/api/v1/dev', createDevRouter(io));

server.listen(PORT, () => {
    console.log(`Server running on PORT: ${PORT}`);
});
