import {HttpError,normalizeOrderFolio,validateAssessment} from '../validation.js';
import {assessmentAccess,readAssessments,saveAssessment} from '../models/assessment-model.js';
export function assessmentController(pool){return {
 get:async(req,res)=>{
  const folio=normalizeOrderFolio(req.params.folio);
  const db=await pool.connect();try{await db.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY');const order=await assessmentAccess(db,folio,req.user);const result=await readAssessments(db,order,req.user);await db.query('COMMIT');res.json(result);}catch(e){await db.query('ROLLBACK');throw e;}finally{db.release();}
 },
 create:async(req,res)=>{
  if(req.user.role!=='tecnico')throw new HttpError(403,'Solo el técnico asignado registra diagnóstico y presupuesto.');
  const folio=normalizeOrderFolio(req.params.folio);
  res.status(201).json(await saveAssessment(pool,folio,validateAssessment(req.body),req.user,req.requestId));
 }
};}
