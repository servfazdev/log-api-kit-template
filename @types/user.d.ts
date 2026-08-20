export interface UserRequest {
  id: number
  uuid: string
  email: string
  name?: string
  isActive: boolean
  profile?: ProfileRequest
  permissions?: AllowedApp[]
}

export interface ProfileRequest {
  id: number
  uuid: string
  fullName: string
  showName?: string
  birth?: Date
  isActive: boolean
  profileDepartment: ProfileDepartment[]
}

export interface ProfileDepartment {
  id: number
  uuid: string
  departmentId: number
  profileId: number
  roleId: number
  createdAt: string
  updatedAt: string
  deletedAt?: string
  department: Department
}

export interface Department {
  id: number
  uuid: string
  name: string
  parentId?: number
  createdAt: string
  updatedAt: string
  deletedAt?: string
}

export interface DepartmentRequest {
  id: number
  departmentId: number
  uuid: string
  name: string
  role: string
}

export interface AllowedApp {
  name: string
  id: number
  uuid: string
  label: string
  url: string
  icon_path: string | null
  routes: RouteRequest[]
}

export interface RouteRequest {
  path: string
  label: string | null
  icon: string | null
  isMenu: boolean
  actions: string[]
}
