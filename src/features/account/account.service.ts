import { http } from '@/services/http'
import type { Profile, UserSettings } from './account.types'

export const getProfile = () => http<{ user: Profile }>('/account/profile')
export const updateProfile = (payload: Pick<Profile, 'name' | 'email'>) => http<{ user: Profile }>('/account/profile', { method: 'PUT', body: JSON.stringify(payload) })
export const changePassword = (payload: { currentPassword: string; newPassword: string }) => http<void>('/account/password', { method: 'PUT', body: JSON.stringify(payload) })
export const getSettings = () => http<{ settings: UserSettings }>('/account/settings')
export const updateSettings = (payload: UserSettings) => http<{ settings: UserSettings }>('/account/settings', { method: 'PUT', body: JSON.stringify(payload) })
