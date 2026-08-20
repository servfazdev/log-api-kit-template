export type LogAction = 'CREATE' | 'UPDATE' | 'DELETE' | 'INDEX' | 'SHOW' | 'JOB'

export interface LogParams {
  action: LogAction
  description: string
  tableName: string
  status: boolean
  ip: string
  profileName: string
  profileId: string
  errorMessage?: string
}
