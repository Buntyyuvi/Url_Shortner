import api from "./axios";

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  profileImageUrl: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data?: AuthUser;
}

export const signupUser = async (token: string): Promise<AuthResponse> => {
  const response = await api.post("/api/auth/signup", { token });
  return response.data;
};

export const signinUser = async (token: string): Promise<AuthResponse> => {
  const response = await api.post("/api/auth/signin", { token });
  return response.data;
};

export const getMe = async (): Promise<AuthResponse> => {
  const response = await api.get("/api/auth/me");
  return response.data;
};

export const logoutUser = async (): Promise<{ success: boolean; message: string }> => {
  const response = await api.post("/api/auth/logout");
  return response.data;
};
