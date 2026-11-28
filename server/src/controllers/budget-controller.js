import { HttpError, normalizeOrderFolio, uuidPattern } from '../validation.js';
import { canRecordBudget, recordAcceptance, recordCommunication, recordRejection } from '../models/budget-model.js';

export function budgetController(pool) {
  function budgetRequest(req) {
    if (!canRecordBudget(req.user)) throw new HttpError(403, 'Tu rol no permite registrar comunicaciones ni decisiones de presupuestos.');
    const folio = normalizeOrderFolio(req.params.folio);
    const id = req.body?.presupuestoId;
    if (typeof id !== 'string' || !uuidPattern.test(id)) {
      throw new HttpError(422, 'Selecciona una revisión válida del presupuesto.');
    }
    return { folio, presupuestoId: id.toLowerCase() };
  }

  return {
    communicate: async (req, res) => {
      const { folio, presupuestoId } = budgetRequest(req);
      res.status(201).json(await recordCommunication(pool, folio, presupuestoId, req.user));
    },
    accept: async (req, res) => {
      const { folio, presupuestoId } = budgetRequest(req);
      const { canal, evidencia, responsable } = req.body;
      const data = { presupuestoId, canal, evidencia, responsable };
      res.status(201).json(await recordAcceptance(pool, folio, data, req.user, req.requestId));
    },
    reject: async (req, res) => {
      const { folio, presupuestoId } = budgetRequest(req);
      const canal = typeof req.body.canal === 'string' ? req.body.canal.trim().normalize('NFC') : '';
      if (!canal || canal.length > 80 || /[\u0000\uD800-\uDFFF]/u.test(canal)) {
        throw new HttpError(422, 'Captura un canal de comunicación válido de hasta 80 caracteres.');
      }
      const evidencia = typeof req.body.evidencia === 'string' ? req.body.evidencia.trim().normalize('NFC') : '';
      if (evidencia.length < 3 || evidencia.length > 500 || /[\u0000\uD800-\uDFFF]/u.test(evidencia)) {
        throw new HttpError(422, 'Captura de 3 a 500 caracteres de evidencia del rechazo.');
      }
      res.status(201).json(await recordRejection(pool, folio, { presupuestoId, canal, evidencia }, req.user, req.requestId));
    },
  };
}
