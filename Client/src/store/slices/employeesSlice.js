// Client/src/store/slices/employeesSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { fetchStoreEmployees } from '../../api/schedules';

export const loadEmployees = createAsyncThunk('employees/load', async (storeId) => {
  const { data } = await fetchStoreEmployees(storeId);
  return data;
});

const employeesSlice = createSlice({
  name: 'employees',
  initialState: { items: [], status: 'idle' },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadEmployees.pending, (state) => { state.status = 'loading'; })
      .addCase(loadEmployees.fulfilled, (state, action) => { state.items = action.payload; state.status = 'succeeded'; })
      .addCase(loadEmployees.rejected, (state) => { state.status = 'failed'; });
  },
});

export default employeesSlice.reducer;