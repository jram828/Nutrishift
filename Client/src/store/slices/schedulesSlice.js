// Client/src/store/slices/schedulesSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { generateSchedule, publishSchedule } from '../../api/schedules';

export const optimizeSchedule = createAsyncThunk('schedules/optimize', async ({ storeId, weekStartDate }) => {
  const { data } = await generateSchedule({ storeId, weekStartDate });
  return data;
});
export const setPublish = createAsyncThunk('schedules/publish', async (id) => {
  const { data } = await publishSchedule(id);
  return data;
});

const schedulesSlice = createSlice({
  name: 'schedules',
  initialState: { current: null, assignments: [], status: 'idle' },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(optimizeSchedule.pending, (state) => { state.status = 'loading'; })
      .addCase(optimizeSchedule.fulfilled, (state, action) => {
        state.current = action.payload.weekSchedule;
        state.assignments = action.payload.assignments;
        state.status = 'succeeded';
      })
      .addCase(optimizeSchedule.rejected, (state) => { state.status = 'failed'; })
      .addCase(setPublish.fulfilled, (state, action) => {
        if (state.current && action.payload.id === state.current.id) {
          state.current.status = 'published';
        }
      });
  },
});

export default schedulesSlice.reducer;