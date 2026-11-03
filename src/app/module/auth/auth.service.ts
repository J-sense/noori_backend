// Example Auth Service: handles business logic like database queries or calculations

interface IRegisterPayload {
  name: string;
  email: string;
  password?: string;
}

interface ILoginPayload {
  email: string;
  password?: string;
}

const registerUser = async (payload: IRegisterPayload) => {
  // In a real application, you'd hash the password and save to DB
  return {
    id: "user_123",
    name: payload.name,
    email: payload.email,
  };
};

const loginUser = async (payload: ILoginPayload) => {
  // In a real application, verify user credentials & generate JWT token
  return {
    token: "mock-jwt-token-xyz-123",
    user: {
      id: "user_123",
      email: payload.email,
    },
  };
};

export const AuthService = {
  registerUser,
  loginUser,
};

