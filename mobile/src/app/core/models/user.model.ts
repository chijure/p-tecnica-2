export interface User {
  id: number;
  name: string;
  email: string;
}

// Auth responses may return token only; user is fetched via /me
export interface AuthTokenPayload {
  token: string;
  token_type: 'bearer';
  expires_in?: number;
}
