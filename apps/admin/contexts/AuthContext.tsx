import { useAuth as useClerkAuth, useUser, useClerk } from "@clerk/clerk-expo";
import React, { createContext, useContext } from "react";

const API_BASE = process.env.EXPO_PUBLIC_API_URL ?? "https://api.asaancare.pk";
export { API_BASE };

export type DoctorUser = {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  phone: string | null;
  specialty: string;
  city: string;
  pmdcNumber: string | null;
  verificationStatus: string;
  avatarUrl: string | null;
  consultationFee: string | null;
  rating: string | null;
  appointmentsCompleted: number;
};

type AuthContextType = {
  doctor: DoctorUser | null;
  isLoggedIn: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType>({
  doctor: null,
  isLoggedIn: false,
  isLoading: true,
  login: async () => false,
  logout: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { isLoaded, isSignedIn } = useClerkAuth();
  const { user: clerkUser } = useUser();
  const { signOut } = useClerk();

  const doctor: DoctorUser | null =
    isSignedIn && clerkUser
      ? {
          id: clerkUser.id,
          userId: clerkUser.id,
          fullName: clerkUser.fullName ?? "",
          email: clerkUser.primaryEmailAddress?.emailAddress ?? "",
          phone: clerkUser.phoneNumbers?.[0]?.phoneNumber ?? null,
          specialty: (clerkUser.publicMetadata?.specialty as string) ?? "",
          city: (clerkUser.publicMetadata?.city as string) ?? "",
          pmdcNumber: (clerkUser.publicMetadata?.pmdcNumber as string) ?? null,
          verificationStatus:
            (clerkUser.publicMetadata?.verificationStatus as string) ?? "PENDING",
          avatarUrl: clerkUser.imageUrl ?? null,
          consultationFee:
            (clerkUser.publicMetadata?.consultationFee as string) ?? null,
          rating: (clerkUser.publicMetadata?.rating as string) ?? null,
          appointmentsCompleted:
            (clerkUser.publicMetadata?.appointmentsCompleted as number) ?? 0,
        }
      : null;

  const login = async (_email: string, _password: string): Promise<boolean> => {
    return !!isSignedIn;
  };

  const logout = async () => {
    await signOut();
  };

  return (
    <AuthContext.Provider
      value={{ doctor, isLoggedIn: !!isSignedIn, isLoading: !isLoaded, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
