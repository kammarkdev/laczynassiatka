import { supabaseClient } from "../../db/supabase.client";

// Base API client configuration
const API_BASE_URL = "/api/v1";

export async function apiFetch<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;

  // Get current session token from Supabase
  const {
    data: { session },
  } = await supabaseClient.auth.getSession();
  const token = session?.access_token;

  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: "Unknown error" }));
    throw new Error(error.message || `HTTP error! status: ${response.status}`);
  }

  // Handle 204 No Content
  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

// API client with axios-like interface
export const apiClient = {
  async get<T>(endpoint: string, config?: { params?: Record<string, string | number> }): Promise<{ data: T }> {
    const url = config?.params ? `${endpoint}?${new URLSearchParams(config.params).toString()}` : endpoint;
    const data = await apiFetch<T>(url);
    return { data };
  },

  async post<T>(endpoint: string, body?: unknown): Promise<{ data: T }> {
    const data = await apiFetch<T>(endpoint, {
      method: "POST",
      body: JSON.stringify(body),
    });
    return { data };
  },

  async patch<T>(endpoint: string, body?: unknown): Promise<{ data: T }> {
    const data = await apiFetch<T>(endpoint, {
      method: "PATCH",
      body: JSON.stringify(body),
    });
    return { data };
  },

  async delete<T>(endpoint: string): Promise<{ data: T }> {
    const data = await apiFetch<T>(endpoint, {
      method: "DELETE",
    });
    return { data };
  },
};
