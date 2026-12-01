import { useEffect, useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { LoadingState } from '@/components/feedback/LoadingState'
import { getOnboarding } from '@/features/onboarding/onboarding.service'
export function OnboardingGate(){const loc=useLocation();const [done,setDone]=useState<boolean|null>(null);useEffect(()=>{void getOnboarding().then(r=>setDone(r.onboarding.completed)).catch(()=>setDone(true))},[loc.pathname]);if(done===null)return <div className="grid min-h-screen place-items-center bg-app-bg"><LoadingState/></div>;if(!done&&loc.pathname!=='/onboarding')return <Navigate to="/onboarding" replace/>;return <Outlet/>}
