import crypto from 'node:crypto'
import type { NextFunction, Request, Response } from 'express'
import { env } from '../config/env.js'

type Bucket = { count:number; resetAt:number }
const MAX_BUCKETS = 20_000

export function securityHeaders(_req:Request,res:Response,next:NextFunction){
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('X-Frame-Options','DENY')
  res.setHeader('Referrer-Policy','no-referrer')
  res.setHeader('Permissions-Policy','camera=(), microphone=(), geolocation=(), payment=()')
  res.setHeader('Cross-Origin-Resource-Policy','same-site')
  res.setHeader('Cross-Origin-Opener-Policy','same-origin')
  res.setHeader('X-DNS-Prefetch-Control','off')
  res.setHeader('Cache-Control','no-store')
  if(env.NODE_ENV==='production'){
    res.setHeader('Strict-Transport-Security','max-age=31536000; includeSubDomains')
  }
  next()
}

export function requestId(_req:Request,res:Response,next:NextFunction){
  // IDs são gerados no servidor para evitar log injection/correlação controlada pelo cliente.
  const id=crypto.randomUUID()
  res.setHeader('x-request-id',id)
  res.locals.requestId=id
  next()
}

export function verifyWriteOrigin(req:Request,res:Response,next:NextFunction){
  if(['GET','HEAD','OPTIONS'].includes(req.method))return next()
  const origin=req.get('origin')
  if(!origin){
    if(env.NODE_ENV!=='production')return next()
    return res.status(403).json({message:'Origem da requisição ausente.'})
  }
  try{
    if(new URL(origin).origin!==new URL(env.CLIENT_URL).origin){
      return res.status(403).json({message:'Origem da requisição não autorizada.'})
    }
  }catch{
    return res.status(403).json({message:'Origem da requisição inválida.'})
  }
  next()
}

export function rateLimit(options:{windowMs:number;limit:number;prefix:string;maxBuckets?:number;identity?:'user'|'ip'}){
  const limiterBuckets = new Map<string, Bucket>()
  const capacity = options.maxBuckets ?? MAX_BUCKETS
  return (req:Request,res:Response,next:NextFunction)=>{
    const now=Date.now()
    const userId=(req as Request & {userId?:string}).userId
    const identity=options.identity==='user'&&userId?userId:req.ip||req.socket.remoteAddress||'unknown'
    const key=`${options.prefix}:${identity}`
    let bucket=limiterBuckets.get(key)
    if(!bucket||bucket.resetAt<=now){
      if (!bucket && limiterBuckets.size >= capacity) {
        for (const [storedKey, stored] of limiterBuckets) {
          if (stored.resetAt <= now) limiterBuckets.delete(storedKey)
        }
        if (limiterBuckets.size >= capacity) {
          res.setHeader('Retry-After', String(Math.max(1, Math.ceil(options.windowMs / 1000))))
          return res.status(429).json({ message: 'Muitas tentativas. Aguarde e tente novamente.' })
        }
      }
      bucket={count:0,resetAt:now+options.windowMs}
      limiterBuckets.set(key,bucket)
    }
    bucket.count++
    res.setHeader('RateLimit-Limit',String(options.limit))
    res.setHeader('RateLimit-Remaining',String(Math.max(0,options.limit-bucket.count)))
    res.setHeader('RateLimit-Reset',String(Math.ceil(bucket.resetAt/1000)))
    if(bucket.count>options.limit){
      res.setHeader('Retry-After',String(Math.max(1,Math.ceil((bucket.resetAt-now)/1000))))
      return res.status(429).json({message:'Muitas tentativas. Aguarde e tente novamente.'})
    }
    next()
  }
}

export const authLimiter=rateLimit({windowMs:15*60*1000,limit:10,prefix:'auth'})
export const apiLimiter=rateLimit({windowMs:60*1000,limit:180,prefix:'api'})

