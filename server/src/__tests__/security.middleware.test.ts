import { describe, expect, it, vi } from 'vitest'
import { rateLimit, requestId, verifyWriteOrigin } from '../middleware/security.middleware.js'

function mocks(ip='127.0.0.1',origin?:string){
  const headers:Record<string,string>={}
  const req:any={
    ip,
    method:'POST',
    socket:{remoteAddress:ip},
    get:(name:string)=>name.toLowerCase()==='origin'?origin:undefined,
  }
  const res:any={
    locals:{},
    setHeader:(k:string,v:string)=>headers[k]=String(v),
    status:vi.fn().mockReturnThis(),
    json:vi.fn(),
  }
  return {req,res,headers}
}

describe('security middleware',()=>{
  it('bounds memory and fails closed instead of evicting blocked identities',()=>{
    const mw=rateLimit({windowMs:10000,limit:1,prefix:'capacity',maxBuckets:1})
    const first=mocks('10.0.0.1')
    mw(first.req,first.res,vi.fn())
    const stranger=mocks('10.0.0.2'), next=vi.fn()
    mw(stranger.req,stranger.res,next)
    expect(stranger.res.status).toHaveBeenCalledWith(429)
    expect(next).not.toHaveBeenCalled()
    mw(first.req,first.res,next)
    expect(first.res.status).toHaveBeenCalledWith(429)
  })
  it('permite chamadas dentro do rate limit',()=>{
    const mw=rateLimit({windowMs:10000,limit:2,prefix:'test-ok'})
    const {req,res}=mocks('1.1.1.1')
    const next=vi.fn()
    mw(req,res,next)
    expect(next).toHaveBeenCalledOnce()
  })

  it('bloqueia após exceder rate limit e informa Retry-After',()=>{
    const mw=rateLimit({windowMs:10000,limit:1,prefix:'test-block'})
    const a=mocks('2.2.2.2')
    mw(a.req,a.res,vi.fn())
    const b=mocks('2.2.2.2')
    const next=vi.fn()
    mw(b.req,b.res,next)
    expect(b.res.status).toHaveBeenCalledWith(429)
    expect(b.headers['Retry-After']).toBeTruthy()
    expect(next).not.toHaveBeenCalled()
  })

  it('gera request id no servidor',()=>{
    const {req,res,headers}=mocks()
    const next=vi.fn()
    requestId(req,res,next)
    expect(headers['x-request-id']).toMatch(/^[0-9a-f-]{36}$/)
    expect(res.locals.requestId).toBe(headers['x-request-id'])
    expect(next).toHaveBeenCalledOnce()
  })

  it('permite métodos seguros independentemente de Origin',()=>{
    const {req,res}=mocks('3.3.3.3','https://evil.example')
    req.method='GET'
    const next=vi.fn()
    verifyWriteOrigin(req,res,next)
    expect(next).toHaveBeenCalledOnce()
  })

  it('permite escrita da origem configurada',()=>{
    const {req,res}=mocks('4.4.4.4','http://localhost:5173')
    const next=vi.fn()
    verifyWriteOrigin(req,res,next)
    expect(next).toHaveBeenCalledOnce()
  })

  it('bloqueia escrita de origem diferente',()=>{
    const {req,res}=mocks('5.5.5.5','https://evil.example')
    const next=vi.fn()
    verifyWriteOrigin(req,res,next)
    expect(res.status).toHaveBeenCalledWith(403)
    expect(next).not.toHaveBeenCalled()
  })
})
