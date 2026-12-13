import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Request,Response } from 'express'
const mocks=vi.hoisted(()=>({ enabled:true,verify:vi.fn(),resolve:vi.fn() }))
vi.mock('../services/firebase-auth.service.js',()=>({firebaseEnabled:()=>mocks.enabled,verifyFirebaseIdentity:mocks.verify}))
vi.mock('../services/oauth-identity.service.js',()=>({resolveIdentity:mocks.resolve}))
vi.mock('../utils/jwt.js',()=>({passwordSessionVersion:()=> 'version',signSession:()=> 'signed-session',sessionCookieOptions:{httpOnly:true}}))
import {firebaseSession} from '../controllers/firebase-auth.controller.js'
const response=()=>({status:vi.fn().mockReturnThis(),json:vi.fn(),cookie:vi.fn()})
beforeEach(()=>{vi.resetAllMocks();mocks.enabled=true})
describe('Firebase session exchange',()=>{
  it('issues an app cookie only after server-side token verification',async()=>{
    mocks.verify.mockResolvedValue({provider:'firebase:project',subject:'uid',email:'user@example.com',name:'User'})
    mocks.resolve.mockResolvedValue({id:'user',name:'User',email:'user@example.com',createdAt:'now',passwordHash:'private'})
    const res=response();await firebaseSession({body:{idToken:'a'.repeat(150)}} as Request,res as unknown as Response)
    expect(res.cookie).toHaveBeenCalledWith('lifetracker_session','signed-session',{httpOnly:true})
    expect(res.json).toHaveBeenCalledWith({user:{id:'user',name:'User',email:'user@example.com',createdAt:'now'}})
  })
  it('refuses unverified/invalid tokens without touching user data',async()=>{
    mocks.verify.mockRejectedValue(new Error('EMAIL_NOT_VERIFIED'))
    const res=response();await firebaseSession({body:{idToken:'a'.repeat(150)}} as Request,res as unknown as Response)
    expect(res.status).toHaveBeenCalledWith(401);expect(res.cookie).not.toHaveBeenCalled();expect(mocks.resolve).not.toHaveBeenCalled()
  })
  it('fails closed before configuration',async()=>{
    mocks.enabled=false;const res=response();await firebaseSession({body:{idToken:'a'.repeat(150)}} as Request,res as unknown as Response)
    expect(res.status).toHaveBeenCalledWith(503);expect(mocks.verify).not.toHaveBeenCalled()
  })
  it('does not silently link an existing account with the same email',async()=>{
    mocks.verify.mockResolvedValue({provider:'firebase:project',subject:'uid',email:'user@example.com',name:'User'});mocks.resolve.mockRejectedValue(new Error('ACCOUNT_EXISTS'))
    const res=response();await firebaseSession({body:{idToken:'a'.repeat(150)}} as Request,res as unknown as Response)
    expect(res.status).toHaveBeenCalledWith(409);expect(res.cookie).not.toHaveBeenCalled()
  })
})
