/**
 * Authenticated user model.
 */
export interface IUser {
  id: number;
  username: string;
  nombre: string;
  rol: string;
}

/**
 * Login request payload.
 */
export interface ILoginRequest {
  username: string;
  password: string;
}

/**
 * Successful login response.
 */
export interface ILoginResponse {
  token: string;
  user: IUser;
}

/**
 * JWT payload structure.
 */
export interface IJwtPayload {
  sub: number;
  username: string;
  rol: string;
  iat?: number;
  exp?: number;
}
