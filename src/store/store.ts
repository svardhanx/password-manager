import { configureStore } from "@reduxjs/toolkit";
import commonReducer from "./slices/common";
import credentialsReducer from "./slices/credentials";

export const createStore = () => configureStore({
  reducer: { common: commonReducer, credentials: credentialsReducer },
  devTools: true,
});

type AppStore = ReturnType<typeof createStore>;
export type AppRootState = ReturnType<AppStore["getState"]>;

export type AppDispatch = AppStore["dispatch"];
