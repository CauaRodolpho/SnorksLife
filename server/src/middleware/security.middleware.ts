import crypto from 'node:crypto'
import type { NextFunction, Request, Response } from 'express'
import { env } from '../config/env.js'

type Bucket = { count:number; resetAt:number }
const buckets = new Map<string,Bucket>()
const MAX_BUCKETS = 20_000

const cleanupTimer=setInterval(()=>{
  const now=Date.now()
  for(const [key,bucket] of buckets){
    if(bucket.resetAt<=now)buckets.delete(key)
  }
  if(buckets.size>MAX_BUCKETS){
    const excess=buckets.size-MAX_BUCKETS
    let removed=0
    for(const key of buckets.keys()){
      buckets.delete(key)
      if(++removed>=excess)break
    }
  }
},5*60*1000)
cleanupTimer.unref()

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

export function rateLimit(options:{windowMs:number;limit:number;prefix:string}){
  return (req:Request,res:Response,next:NextFunction)=>{
    const now=Date.now()
    const identity=req.ip||req.socket.remoteAddress||'unknown'
    const key=`${options.prefix}:${identity}`
    let bucket=buckets.get(key)
    if(!bucket||bucket.resetAt<=now){
      bucket={count:0,resetAt:now+options.windowMs}
      buckets.set(key,bucket)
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
