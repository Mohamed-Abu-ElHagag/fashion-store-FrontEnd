export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'admin' | 'user' | 'guest';
}
export interface IRegisterData {
    full_name: string;      
    phone_number: string;   
    email: string;
    password: string;
}

export interface ILoginData {
  email: string;
  password: string;
}

export interface ILoginRes {
  message: string;
  token: string;
  user: User;
}

export interface ITokenData {
  _id: string;
  name: string;
  role: 'admin' | 'user' | 'guest';
  iat: number;
  exp: number;
}