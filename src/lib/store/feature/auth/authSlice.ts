// src/lib/store/authSlice.ts
//
// RTK Query already caches the /me response. This slice exists purely so the
// rest of the app (route guards, selectors, non-component code) can read
// `{ user, role, status }` synchronously without importing the query hook.
// We keep it in sync via the matchers below — never write to it manually
// from a component.

import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { api, type AuthUser } from "./authApi";

export type AuthStatus = "idle" | "loading" | "authenticated" | "unauthenticated";

interface AuthState {
  user: AuthUser | null;
  status: AuthStatus;
}

const initialState: AuthState = {
  user: null,
  status: "idle",
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    // Used by the logout mutation's onQueryStarted to clear state immediately,
    // without waiting for a refetch.
    clearAuth(state) {
      state.user = null;
      state.status = "unauthenticated";
    },
  },
  extraReducers: (builder) => {
    builder
      .addMatcher(api.endpoints.getMe.matchPending, (state) => {
        state.status = "loading";
      })
      .addMatcher(
        api.endpoints.getMe.matchFulfilled,
        (state, action: PayloadAction<AuthUser>) => {
          state.user = action.payload;
          state.status = "authenticated";
        }
      )
      .addMatcher(api.endpoints.getMe.matchRejected, (state) => {
        state.user = null;
        state.status = "unauthenticated";
      })
      .addMatcher(
        api.endpoints.login.matchFulfilled,
        (state, action: PayloadAction<AuthUser>) => {
          state.user = action.payload;
          state.status = "authenticated";
        }
      )
      .addMatcher(api.endpoints.logout.matchFulfilled, (state) => {
        state.user = null;
        state.status = "unauthenticated";
      });
  },
});

export const { clearAuth } = authSlice.actions;
export default authSlice.reducer;

// ── Selectors ──────────────────────────────────────────────────────────────
export const selectAuthUser = (state: { auth: AuthState }) => state.auth.user;
export const selectAuthStatus = (state: { auth: AuthState }) => state.auth.status;
export const selectRole = (state: { auth: AuthState }) => state.auth.user?.role ?? null;