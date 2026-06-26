// src/lib/store/api.ts
//
// Single RTK Query API slice. The JWT lives in an httpOnly cookie set by the
// server on /login — we never read or write it from JS. `credentials: "include"`
// makes the browser send that cookie automatically on every request.

import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export type Role = "super_admin" | "org_admin" | "supervisor";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar?: string;
  orgId?: string;
  siteId?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export const api = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({
    baseUrl: import.meta.env.VITE_API_URL ?? "/api",
    credentials: "include", // send + receive the httpOnly cookie
  }),
  tagTypes: ["Auth"],
  endpoints: (builder) => ({
    // Called once on app boot (and after login) to resolve "who am I".
    // 401 here just means "not logged in" — not an error to surface loudly.
    getMe: builder.query<AuthUser, void>({
      query: () => "/auth/me",
      providesTags: ["Auth"],
    }),

    login: builder.mutation<AuthUser, LoginRequest>({
      query: (body) => ({ url: "/auth/login", method: "POST", body }),
      invalidatesTags: ["Auth"],
    }),

    logout: builder.mutation<void, void>({
      query: () => ({ url: "/auth/logout", method: "POST" }),
      invalidatesTags: ["Auth"],
    }),
  }),
});

export const { useGetMeQuery, useLoginMutation, useLogoutMutation } = api;