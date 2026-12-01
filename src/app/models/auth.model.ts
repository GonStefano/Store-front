export interface LoginRequest {
    username: string;
    password: string;
}

// Lo que devuelve el backend en /auth/login
export interface TokenResponse {
    token: string;
}

// Lo que devuelve el backend en /auth/me
export interface UserProfile {
    id: number;
    username: string;
    role: string;
}

// Estado completo del usuario en la app (token + perfil)
export interface AuthResponse {
    token: string;
    username: string;
    role: string;
}