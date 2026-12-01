import type { Request, Response } from 'express'
import type { AuthenticatedRequest } from '../middleware/auth.middleware.js'
import { buildInsights } from '../services/insight.service.js'

export async function listInsights(req:Request,res:Response){
  const {userId}=req as AuthenticatedRequest
  const insights=await buildInsights(userId)
  return res.json({generatedAt:new Date().toISOString(),insights})
}
