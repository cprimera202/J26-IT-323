"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { api } from "@/services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifyUser = async () => {
      const token = sessionStorage.getItem("token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await api.get("/auth/me");
        setUser(response.data.user);
      } catch (error) {
        sessionStorage.removeItem("token");
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    verifyUser();
  }, []);

  const login = async (email, password) => {
    const response = await api.post("/auth/login", {
      email,
      password
    });

    sessionStorage.setItem("token", response.data.token);
    setUser(response.data.user);

    return response.data.user;
  };

  const register = async (data) => {
    const response = await api.post("/auth/register", data);
    return response.data;
  };

  const updateProfile = async (data) => {
    const response = await api.put("/auth/profile", data);
    setUser(response.data.user);
    return response.data;
  };

  const uploadProfilePicture = async (file) => {
    const formData = new FormData();
    formData.append("image", file);
    const response = await api.post("/auth/profile-picture", formData, {
      headers: { "Content-Type": "multipart/form-data" }
    });
    setUser(response.data.user);
    return response.data;
  };

  const logout = () => {
    sessionStorage.removeItem("token");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        updateProfile,
        uploadProfilePicture,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}