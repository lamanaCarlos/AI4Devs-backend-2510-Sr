# Plan de Implementación - Endpoints Kanban

## Objetivo
Crear dos endpoints para manipular la lista de candidatos en una interfaz tipo kanban:
- `GET /positions/:id/candidates` - Obtener candidatos en proceso para una posición
- `PUT /candidates/:id/stage` - Actualizar la etapa del candidato

## Arquitectura y Principios
- **Domain-Driven Design (DDD)**: Separación clara entre domain, application y presentation
- **SOLID**: Principios de responsabilidad única, inversión de dependencias
- **DRY**: Reutilización de código y evitar duplicación

## Estructura del Plan

### Fase 1: Análisis y Preparación
1. ✅ Analizar estructura del proyecto
2. ✅ Revisar modelos de dominio existentes
3. ✅ Entender relaciones entre Application, Candidate, Interview, InterviewStep

### Fase 2: Crear Servicios de Aplicación
1. Crear `applicationService.ts` para lógica de posiciones
2. Crear método `getCandidatesByPosition(positionId: number)` que:
   - Obtiene todas las aplicaciones para una posición
   - Calcula la puntuación media de entrevistas por candidato
   - Retorna nombre completo, currentInterviewStep y puntuación media
3. Crear método `updateCandidateStage(applicationId: number, newStageId: number)` que:
   - Valida que la aplicación exista
   - Valida que el nuevo stage pertenezca al InterviewFlow de la posición
   - Actualiza el currentInterviewStep de la Application

### Fase 3: Crear Controladores
1. Crear `positionController.ts` con:
   - `getCandidatesByPosition` - maneja GET /positions/:id/candidates
2. Actualizar `candidateController.ts` con:
   - `updateCandidateStage` - maneja PUT /candidates/:id/stage

### Fase 4: Crear Rutas
1. Crear `positionRoutes.ts` para rutas de posiciones
2. Actualizar `candidateRoutes.ts` para incluir PUT /:id/stage
3. Registrar rutas en `index.ts`

### Fase 5: Validaciones
1. Crear validadores para:
   - Validar que positionId existe
   - Validar que applicationId existe
   - Validar que newStageId pertenece al InterviewFlow de la posición
   - Validar formato de IDs

### Fase 6: Mejoras en Modelos de Dominio (si es necesario)
1. Agregar métodos estáticos en `Application` para:
   - Buscar aplicaciones por positionId
   - Calcular puntuación media de entrevistas
2. Agregar métodos en `InterviewStep` para:
   - Validar que pertenece a un InterviewFlow

### Fase 7: Testing y Documentación
1. Verificar que los endpoints funcionan correctamente
2. Documentar los endpoints en el código
3. Crear archivo promptsCL.md con todos los prompts

## Respuestas Aclaratorias Confirmadas
1. `PUT /candidates/:id/stage`: El `:id` se refiere al ID del **CANDIDATO** (no de la Application)
2. Body del PUT: `{ "currentInterviewStep": <interviewStepId> }` (solo este campo)
3. Validar que el nuevo stage pertenezca al InterviewFlow de la posición
4. Puntuación media: Si no hay entrevistas, retornar `0`
5. Contar TODAS las entrevistas, si tiene score `null`, contarlo como `0`
6. Devolver `currentInterviewStep` como ID (no como objeto)
7. Validar que la posición exista antes de devolver candidatos
8. Validar que el candidato tenga una aplicación activa para esa posición antes de actualizar el stage

## Estructura de Archivos a Crear/Modificar

### Nuevos Archivos
- `backend/src/application/services/applicationService.ts`
- `backend/src/presentation/controllers/positionController.ts`
- `backend/src/routes/positionRoutes.ts`
- `backend/src/application/validators/applicationValidator.ts` (opcional)

### Archivos a Modificar
- `backend/src/presentation/controllers/candidateController.ts`
- `backend/src/routes/candidateRoutes.ts`
- `backend/src/index.ts`
- `backend/src/domain/models/Application.ts` (posibles mejoras)

## Detalles de Implementación

### GET /positions/:id/candidates
**Response:**
```json
[
  {
    "candidateId": 1,
    "applicationId": 1,
    "fullName": "John Doe",
    "currentInterviewStep": 1,
    "averageScore": 8.5
  }
]
```
**Notas:**
- `averageScore`: Si no hay entrevistas, retorna `0`
- `averageScore`: Si hay entrevistas con `score` null, se cuentan como `0`
- `currentInterviewStep`: Se devuelve como ID numérico

### PUT /candidates/:id/stage
**Parámetros:**
- `:id` = ID del Candidato (no de la Application)

**Request Body:**
```json
{
  "currentInterviewStep": 2,
  "positionId": 1
}
```
**Nota:** Necesitamos `positionId` para identificar qué aplicación actualizar, ya que un candidato puede tener múltiples aplicaciones.

**Response:**
```json
{
  "message": "Stage updated successfully",
  "data": {
    "applicationId": 1,
    "candidateId": 1,
    "currentInterviewStep": 2
  }
}
```
