import { get } from './http'

export const consultarHealth = () => get<string>('/api/health')
