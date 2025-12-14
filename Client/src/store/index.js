// Client/src/store/index.js
import { configureStore } from '@reduxjs/toolkit';
import storesReducer from './slices/storesSlice';
import employeesReducer from './slices/employeesSlice';
import schedulesReducer from './slices/schedulesSlice';

export default configureStore({
  reducer: {
    stores: storesReducer,
    employees: employeesReducer,
    schedules: schedulesReducer,
  },
});