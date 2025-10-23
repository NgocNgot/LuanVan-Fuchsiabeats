export interface Role {
  _id: string;
  name: string;
  permissions: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  birthdate?: string;
  gender?: "Male" | "Female" | "Other";
  role: Role | string; // populated hay chỉ id
  provider: "local" | "google";
  providerID?: string;
  isActive: boolean;
  lastLogin?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  phone?: string;
  birthdate?: string;
  gender?: "Male" | "Female" | "Other";
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
}
