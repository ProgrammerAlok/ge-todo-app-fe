import React, { createContext, useState, useEffect, useContext } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { loginUser, registerUser, getProfile } from "../services/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [userToken, setUserToken] = useState(null);
  const [userInfo, setUserInfo] = useState(null);

  const login = async (email, password) => {
    setIsLoading(true);
    try {
      const response = await loginUser(email, password);
      if (response.access_token) {
        setUserToken(response.access_token);
        setUserInfo(response.user);
        await AsyncStorage.setItem("userToken", response.access_token);
        await AsyncStorage.setItem("userInfo", JSON.stringify(response.user));

        // Navigate to app after successful login
        router.replace("/(app)");
      }
    } catch (error) {
      console.log("Login error:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (name, email, password) => {
    setIsLoading(true);
    try {
      const response = await registerUser(name, email, password);
      if (response.access_token) {
        setUserToken(response.access_token);
        setUserInfo(response.user);
        await AsyncStorage.setItem("userToken", response.access_token);
        await AsyncStorage.setItem("userInfo", JSON.stringify(response.user));

        // Navigate to app after successful registration
        router.replace("/(app)");
      }
    } catch (error) {
      console.log("Registration error:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      // Clear storage first
      await AsyncStorage.removeItem("userToken");
      await AsyncStorage.removeItem("userInfo");

      // Clear state
      setUserToken(null);
      setUserInfo(null);

      // Navigate to login screen
      router.replace("/(auth)/login");
    } catch (error) {
      console.log("Error during logout:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const isLoggedIn = async () => {
    try {
      setIsLoading(true);
      const token = await AsyncStorage.getItem("userToken");
      const userInfo = await AsyncStorage.getItem("userInfo");

      if (token && userInfo) {
        setUserToken(token);
        setUserInfo(JSON.parse(userInfo));
      } else {
        setUserToken(null);
        setUserInfo(null);
      }
    } catch (error) {
      console.log("isLoggedIn error:", error);
      setUserToken(null);
      setUserInfo(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    isLoggedIn();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        login,
        register,
        logout,
        isLoading,
        userToken,
        userInfo,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
