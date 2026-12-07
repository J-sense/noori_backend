export interface IRegisterPayload {
  name: string;
  email: string;
  password: string;
  username?: string;
  bio?: string;
}
export interface ILoginPayload {
  email: string;
  password: string;
}
