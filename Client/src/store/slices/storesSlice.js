// Client/src/store/slices/storesSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { fetchStores } from '../../api/schedules';

export const loadStores = createAsyncThunk('stores/load', async () => {
  const { data } = await fetchStores();
  return data;
});

const storesSlice = createSlice({
  name: 'stores',
  initialState: { items: [], status: 'idle' },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadStores.pending, (state) => { state.status = 'loading'; })
      .addCase(loadStores.fulfilled, (state, action) => { state.items = action.payload; state.status = 'succeeded'; })
      .addCase(loadStores.rejected, (state) => { state.status = 'failed'; });
  },
});

export default storesSlice.reducer;