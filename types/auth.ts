export type Role = "SALESPERSON" | "MANAGER" | "ADMIN";

export interface User {
  user_id: string;
  name: string;
  email: string;
  role: Role;
  department?: string;
}

export interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (token: string, user: User) => void;
  logout: () => void;
  isLoading: boolean;
}
