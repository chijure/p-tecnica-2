import { User } from './user.model';

// Compatible con respuestas { token, user } y { data: { token, ... } }
export interface AuthResponse {
  token?: string;
  user?: User;
  data?: {
    token: string;
    token_type?: string;
    expires_in?: number;
    user?: User;
  };
  message?: string;
  success?: boolean;
}
