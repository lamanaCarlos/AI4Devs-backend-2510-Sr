import { Request, Response } from 'express';
import { addCandidate, findCandidateById } from '../../application/services/candidateService';
import { updateCandidateStage } from '../../application/services/applicationService';

export const addCandidateController = async (req: Request, res: Response) => {
    try {
        const candidateData = req.body;
        const candidate = await addCandidate(candidateData);
        res.status(201).json({ message: 'Candidate added successfully', data: candidate });
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: 'Error adding candidate', error: error.message });
        } else {
            res.status(400).json({ message: 'Error adding candidate', error: 'Unknown error' });
        }
    }
};

export const getCandidateById = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID format' });
        }
        const candidate = await findCandidateById(id);
        if (!candidate) {
            return res.status(404).json({ error: 'Candidate not found' });
        }
        res.json(candidate);
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

/**
 * Controlador para actualizar la etapa (stage) de un candidato
 * PUT /candidates/:id/stage
 */
export const updateCandidateStageController = async (req: Request, res: Response): Promise<void> => {
    try {
        const candidateId = parseInt(req.params.id);
        
        if (isNaN(candidateId)) {
            res.status(400).json({ error: 'Invalid candidate ID format' });
            return;
        }

        const { currentInterviewStep, positionId } = req.body;

        if (!currentInterviewStep || typeof currentInterviewStep !== 'number') {
            res.status(400).json({ error: 'currentInterviewStep is required and must be a number' });
            return;
        }

        if (!positionId || typeof positionId !== 'number') {
            res.status(400).json({ error: 'positionId is required and must be a number' });
            return;
        }

        const application = await updateCandidateStage(candidateId, positionId, currentInterviewStep);
        
        res.json({
            message: 'Stage updated successfully',
            data: {
                applicationId: application.id,
                candidateId: candidateId,
                currentInterviewStep: application.currentInterviewStep,
            },
        });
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

export { addCandidate };