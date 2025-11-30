import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_BASE_URL } from "../utils/constants";
import { router } from "expo-router";

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add request interceptor to include auth token
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem("userToken");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.log("Error getting token from storage:", error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor to handle common errors
api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      try {
        await AsyncStorage.removeItem("userToken");
        await AsyncStorage.removeItem("userInfo");
        // Navigate to login screen
        router.replace("/(auth)/login");
      } catch (storageError) {
        console.log("Error clearing storage:", storageError);
      }
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const loginUser = async (email, password) => {
  try {
    const response = await api.post("/auth/login", {
      email,
      password,
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || "Login failed");
  }
};

export const registerUser = async (name, email, password) => {
  try {
    const response = await api.post("/auth/register", {
      name,
      email,
      password,
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || "Registration failed");
  }
};

// Todo APIs
export const getTodos = async () => {
  try {
    const response = await api.get("/todos/");
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || "Failed to fetch todos");
  }
};

export const createTodo = async (title) => {
  try {
    const response = await api.post("/todos/", {
      title,
      completed: false,
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || "Failed to create todo");
  }
};

export const updateTodo = async (id, updates) => {
  try {
    const response = await api.put(`/todos/${id}`, updates);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || "Failed to update todo");
  }
};

export const deleteTodo = async (id) => {
  try {
    const response = await api.delete(`/todos/${id}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || "Failed to delete todo");
  }
};

// Profile API
export const getProfile = async () => {
  try {
    const response = await api.get("/users/me");
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || "Failed to fetch profile");
  }
};

export default api;
