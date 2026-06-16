import { useAuth as useClerkAuth, useUser, useClerk } from "@clerk/clerk-expo";
import React, { createContext, useContext } from "react";

export const API_BASE = process.env.EXPO_PUBLIC_API_URL ?? "https://7d7ef1b7-2a8e-4474-8de3-c97e34e0388c-00-2bs4zl1xpqyi1.pike.replit.dev";

export type PatientUser = {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  phone: string | null;
  dateOfBirth: string | null;
  gender: string | null;
  avatarUrl: string | null;
  bloodGroup: string | null;
  address: string | null;
};

type AuthContextType = {
  patient: PatientUser | null;
  token: string | null;
  isLoggedIn: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType>({
  patient: null,
  token: null,
  isLoggedIn: false,
  isLoading: true,
  login: async () => false,
  logout: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { isLoaded, isSignedIn, getToken } = useClerkAuth();
  const { user: clerkUser } = useUser();
  const { signOut } = useClerk();

  const patient: PatientUser | null =
    isSignedIn && clerkUser
      ? {
          id: clerkUser.id,
          userId: clerkUser.id,
          fullName: clerkUser.fullName ?? "",
          email: clerkUser.primaryEmailAddress?.emailAddress ?? "",
          phone: clerkUser.phoneNumbers?.[0]?.phoneNumber ?? null,
          dateOfBirth: null,
          gender: null,
          avatarUrl: clerkUser.imageUrl ?? null,
          bloodGroup: null,
          address: null,
        }
      : null;

  const login = async (_email: string, _password: string): Promise<boolean> => {
    return !!isSignedIn;
  };

  const logout = async () => {
    await signOut();
  };

  const token = null;

  return (
    <AuthContext.Provider
      value={{
        patient,
        token,
        isLoggedIn: !!isSignedIn,
        isLoading: !isLoaded,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
