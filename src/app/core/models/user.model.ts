export interface User {
  id: number;
  username: string;
  email: string;
  role: UserRole;
  active: boolean;
}

export enum UserRole {
  USER = 'USER',
  MANAGER = 'MANAGER'
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  username: string;
  role: string;
}

export interface UserSession {
  token: string;
  username: string;
  role: UserRole;
}
