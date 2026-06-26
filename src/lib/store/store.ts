// src/lib/store/index.ts

import { configureStore } from "@reduxjs/toolkit";
import { api } from "./feature/auth/authApi";
import authReducer from "./feature/auth/authSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    [api.reducerPath]: api.reducer,
  },
  middleware: (getDefault) => getDefault().concat(api.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export * from "./feature/auth/authApi";
export * from "./feature/auth/authSlice";