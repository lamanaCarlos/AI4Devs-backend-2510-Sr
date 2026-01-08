import { Request, Response } from 'express';
import { getCandidatesByPosition } from '../../application/services/applicationService';

/**
 * Controlador para obtener los candidatos en proceso de una posición
 * GET /positions/:id/candidates
 */
export const getCandidatesByPositionController = async (req: Request, res: Response): Promise<void> => {
    try {
        const positionId = parseInt(req.params.id);
        
        if (isNaN(positionId)) {
            res.status(400).json({ error: 'Invalid position ID format' });
            return;
        }

        const candidates = await getCandidatesByPosition(positionId);
        res.json(candidates);
    } catch (error) {
        if (error instanceof Error) {
            if (error.message.includes('not found')) {
                res.status(404).json({ error: error.message });
            } else {
                res.status(400).json({ error: error.message });
            }
        } else {
            res.status(500).json({ error: 'Internal Server Error' });
        }
    }
};
