import { configureStore } from "@reduxjs/toolkit";
import { rootReducer } from "@/redux/Reducer/root-reducer";

export const store = configureStore({
  reducer: rootReducer,
  // RTK includes thunk by default
});

export type AppDispatch = typeof store.dispatch;
export type RootState = ReturnType<typeof store.getState>;

