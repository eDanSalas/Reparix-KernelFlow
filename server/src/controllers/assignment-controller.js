import {assignTechnician} from '../models/assignment-model.js';
import {normalizeOrderFolio,validateAssignment} from '../validation.js';
export function assignmentController(pool){return {
 list:async(req,res)=>{const result=await pool.query("SELECT id,display_name AS name FROM reparix.internal_users WHERE active AND role='tecnico' ORDER BY display_name,id");res.json({technicians:result.rows});},
 assign:async(req,res)=>{
  const folio=normalizeOrderFolio(req.params.folio);
  res.status(201).json({order:await assignTechnician(pool,folio,validateAssignment(req.body),req.user.id,req.requestId)});
 }
};}
