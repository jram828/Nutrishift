// store/shiftsSlice.js
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axiosClient from '../../api/axiosClient.js'; // 👈 usa tu cliente centralizado

export const startShift = createAsyncThunk('shifts/start', async ({ employeeId }) => {
  const { data } = await axiosClient.post('/shifts/start', { employeeId });
  return data;
});

export const endShift = createAsyncThunk('shifts/end', async ({ employeeId }) => {
  const { data } = await axiosClient.post('/shifts/end', { employeeId });
  return data;
});

export const fetchWeekly = createAsyncThunk(
  'shifts/weekly',
  async ({ start, end }) => {
    const { data } = await axiosClient.get('/shifts/weekly', {
      params: { start, end },
    });
    return data;
  }
);

const shiftsSlice = createSlice({
  name: 'shifts',
  initialState: {
    openShift: null,
    weekly: [],
    status: 'idle',
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(startShift.fulfilled, (state, action) => {
        state.openShift = action.payload;
      })
      .addCase(endShift.fulfilled, (state) => {
        state.openShift = null;
      })
      .addCase(fetchWeekly.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchWeekly.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.weekly = action.payload;
      })
      .addCase(fetchWeekly.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message;
      });
  },
});

export default shiftsSlice.reducer;