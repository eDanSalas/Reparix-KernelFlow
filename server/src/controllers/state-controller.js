import {normalizeOrderFolio,validateCancellation,validateRepairCompletion,validateStateTransition} from '../validation.js';
import {cancelOrder,completeRepair,readState,transitionState} from '../models/state-model.js';
export function stateController(pool){return {
 get:async(req,res)=>{
  const folio=normalizeOrderFolio(req.params.folio);
  const db=await pool.connect();try{await db.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY');const result=await readState(db,folio,req.user);await db.query('COMMIT');res.json(result);}catch(e){await db.query('ROLLBACK');throw e;}finally{db.release();}
 },
 create:async(req,res)=>{
  const folio=normalizeOrderFolio(req.params.folio);
  res.status(201).json(await transitionState(pool,folio,validateStateTransition(req.body),req.user,req.requestId));
 },
 complete:async(req,res)=>{
  const folio=normalizeOrderFolio(req.params.folio);
  res.status(201).json(await completeRepair(pool,folio,validateRepairCompletion(req.body),req.user,req.requestId));
 },
 cancel:async(req,res)=>{
  const folio=normalizeOrderFolio(req.params.folio);
  const data=validateCancellation(req.body);
  res.status(201).json(await cancelOrder(pool,folio,data,req.user,req.requestId));
 }
};}
