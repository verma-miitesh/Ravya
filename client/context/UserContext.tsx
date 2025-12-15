import React, { createContext, useContext, useState, useEffect } from "react";
import { database } from "@/firebase";
import { ref, get, set, push } from "firebase/database";

export interface User {
  name: string;
  userType: "teacher" | "student";
  email?: string;
  id?: string;
  class?: number;
  section?: string;
  school?: string;
  studentId?: string;
}

interface UserContextType {
  user: User | null;
  login: (identifier: string, password: string, userType: "teacher" | "student") => Promise<void>;
  signup: (userData: any, userType: "teacher" | "student") => Promise<void>;
  logout: () => void;
  isLoading: boolean;
  error: string | null;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load user from localStorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem("ravya_user");
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (error) {
        console.error("Failed to parse saved user:", error);
      }
    }
  }, []);

  const login = async (identifier: string, password: string, userType: "teacher" | "student") => {
    setIsLoading(true);
    setError(null);

    try {
      const path = userType === "teacher" ? "users/teachers" : "users/students";
      const usersRef = ref(database, path);
      const snapshot = await get(usersRef);

      if (!snapshot.exists()) {
        throw new Error("No users found");
      }

      const users = snapshot.val();
      let foundUser: (User & { id: string }) | null = null;

      // Search for user by email or ID
      for (const [id, userData] of Object.entries(users)) {
        const user = userData as any;
        if (user.email === identifier || user.id === identifier) {
          foundUser = { ...user, id };
          break;
        }
      }

      if (!foundUser) {
        throw new Error("User not found");
      }

      // In a real scenario, you'd verify the password against a hash
      // For now, we'll accept any non-empty password
      if (!password) {
        throw new Error("Invalid password");
      }

      const newUser: User = {
        name: foundUser.name,
        userType,
        email: foundUser.email,
        id: foundUser.id,
        class: foundUser.class,
        section: foundUser.section,
      };

      setUser(newUser);
      localStorage.setItem("ravya_user", JSON.stringify(newUser));
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Login failed";
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async (userData: any, userType: "teacher" | "student") => {
    setIsLoading(true);
    setError(null);

    try {
      const path = userType === "teacher" ? "users/teachers" : "users/students";
      const usersRef = ref(database, path);

      // Generate a unique ID for the new user
      const newUserRef = push(usersRef);
      const userId = newUserRef.key;

      if (!userId) {
        throw new Error("Failed to generate user ID");
      }

      // Prepare user data
      const dataToSave = {
        id: userId,
        name: userData.name,
        email: userData.email,
        password: userData.password, // In production, this should be hashed
        role: userType,
        ...(userType === "teacher" && { school: userData.school }),
        ...(userType === "student" && {
          studentId: userData.studentId,
          class: parseInt(userData.class),
          section: userData.section,
        }),
        createdAt: new Date().toISOString(),
      };

      // Save to Firebase
      await set(newUserRef, dataToSave);

      // Also log them in
      const newUser: User = {
        name: userData.name,
        userType,
        email: userData.email,
        id: userId,
        ...(userType === "teacher" && { school: userData.school }),
        ...(userType === "student" && {
          class: parseInt(userData.class),
          section: userData.section,
          studentId: userData.studentId,
        }),
      };

      setUser(newUser);
      localStorage.setItem("ravya_user", JSON.stringify(newUser));
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Signup failed";
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setError(null);
    localStorage.removeItem("ravya_user");
  };

  return (
    <UserContext.Provider value={{ user, login, signup, logout, isLoading, error }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
}
