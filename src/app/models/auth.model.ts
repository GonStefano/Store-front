export interface LoginRequest {
    username: string;
    password: string;
}

export interface AdminUserCreateRequest {
    username: string;
    password: string;
    rol: 'ADMIN' | 'EMPLOYEE';
}

// Lo que devuelve el backend en /auth/login
export interface TokenResponse {
    token: string;
}

// Lo que devuelve el backend en /auth/me
export interface UserResponse {
    id: number;
    username: string;
    role: 'ADMIN' | 'EMPLOYEE' | 'CUSTOMER';
}

// Estado completo del usuario en la app (token + perfil)
export interface AuthResponse {
    token: string;
    username: string;
    role: string;
}