// This interface defines the shape of a user object for TypeScript
export interface IUser {
  id?: number;
  name: string;
  email: string;
  password?: string; // Password is optional for type safety when sending user data back
  createdAt?: Date;
}