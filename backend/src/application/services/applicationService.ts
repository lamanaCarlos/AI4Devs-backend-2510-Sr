import { PrismaClient } from '@prisma/client';
import { Application } from '../../domain/models/Application';
import { Position } from '../../domain/models/Position';
import { Candidate } from '../../domain/models/Candidate';

const prisma = new PrismaClient();

export interface CandidateKanbanInfo {
    candidateId: number;
    applicationId: number;
    fullName: string;
    currentInterviewStep: number;
    averageScore: number;
}

/**
 * Obtiene todos los candidatos en proceso para una posición determinada
 * con su información básica para el kanban
 * @param positionId ID de la posición
 * @returns Array de información de candidatos para kanban
 */
export const getCandidatesByPosition = async (positionId: number): Promise<CandidateKanbanInfo[]> => {
    // Validar que la posición existe
    const position = await Position.findOne(positionId);
    if (!position) {
        throw new Error(`Position with id ${positionId} not found`);
    }

    // Obtener todas las aplicaciones para esta posición
    const applications = await prisma.application.findMany({
        where: {
            positionId: positionId,
        },
        include: {
            candidate: {
                select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                },
            },
            interviews: {
                select: {
                    score: true,
                },
            },
        },
    });

    // Transformar los datos para el formato kanban
    const candidatesInfo: CandidateKanbanInfo[] = applications.map((application) => {
        // Calcular la puntuación media
        // Si no hay entrevistas, retornar 0
        // Si hay entrevistas con score null, contarlas como 0
        let averageScore = 0;
        
        if (application.interviews.length > 0) {
            const totalScore = application.interviews.reduce((sum, interview) => {
                return sum + (interview.score ?? 0);
            }, 0);
            averageScore = totalScore / application.interviews.length;
        }

        return {
            candidateId: application.candidate.id,
            applicationId: application.id,
            fullName: `${application.candidate.firstName} ${application.candidate.lastName}`,
            currentInterviewStep: application.currentInterviewStep,
            averageScore: Math.round(averageScore * 100) / 100, // Redondear a 2 decimales
        };
    });

    return candidatesInfo;
};

/**
 * Actualiza la etapa (stage) de un candidato para una posición específica
 * @param candidateId ID del candidato
 * @param positionId ID de la posición
 * @param newInterviewStepId ID del nuevo InterviewStep
 * @returns Application actualizada
 */
export const updateCandidateStage = async (
    candidateId: number,
    positionId: number,
    newInterviewStepId: number
): Promise<Application> => {
    // Validar que el candidato existe
    const candidate = await Candidate.findOne(candidateId);
    if (!candidate) {
        throw new Error(`Candidate with id ${candidateId} not found`);
    }

    // Validar que la posición existe
    const position = await Position.findOne(positionId);
    if (!position) {
        throw new Error(`Position with id ${positionId} not found`);
    }

    // Buscar la aplicación del candidato para esta posición
    const applicationData = await prisma.application.findFirst({
        where: {
            candidateId: candidateId,
            positionId: positionId,
        },
    });

    if (!applicationData) {
        throw new Error(`Application not found for candidate ${candidateId} and position ${positionId}`);
    }

    // Validar que el nuevo InterviewStep pertenece al InterviewFlow de la posición
    const interviewStep = await prisma.interviewStep.findUnique({
        where: { id: newInterviewStepId },
        include: {
            interviewFlow: true,
        },
    });

    if (!interviewStep) {
        throw new Error(`InterviewStep with id ${newInterviewStepId} not found`);
    }

    // Obtener el InterviewFlow de la posición
    const positionWithFlow = await prisma.position.findUnique({
        where: { id: positionId },
        select: {
            interviewFlowId: true,
        },
    });

    if (!positionWithFlow) {
        throw new Error(`Position with id ${positionId} not found`);
    }

    // Validar que el InterviewStep pertenece al InterviewFlow de la posición
    if (interviewStep.interviewFlowId !== positionWithFlow.interviewFlowId) {
        throw new Error(
            `InterviewStep ${newInterviewStepId} does not belong to the InterviewFlow of position ${positionId}`
        );
    }

    // Actualizar la aplicación
    const application = new Application(applicationData);
    application.currentInterviewStep = newInterviewStepId;
    await application.save();

    return application;
};
