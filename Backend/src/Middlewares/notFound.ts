import { type Request, type Response } from 'express';

// Middleware que captura todas as requisições não tratadas pelas rotas anteriores
export const notFoundMiddleware = (req: Request, res: Response) => {
    // Retorna um status HTTP 404 (Not Found)
    return res.status(404).json({
        error: 'Rota não encontrada',
        path: req.originalUrl,
        method: req.method
    });
};