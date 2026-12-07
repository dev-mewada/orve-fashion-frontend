import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { authApi } from '../services/endpoints';
import { ensureCsrfToken } from '../services/api';

export const fetchSession = createAsyncThunk('auth/fetchSession', async (_, { rejectWithValue }) => {
  try {
    await ensureCsrfToken();
    const data = await authApi.me();
    return data.user;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async (credentials, { rejectWithValue }) => {
    try {
      await ensureCsrfToken();
      const data = await authApi.login(credentials);
      return data.user;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const startRegisterUser = createAsyncThunk(
  'auth/startRegisterUser',
  async (payload, { rejectWithValue }) => {
    try {
      await ensureCsrfToken();
      const data = await authApi.register(payload);
      return data;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const verifyRegisterOtp = createAsyncThunk(
  'auth/verifyRegisterOtp',
  async ({ email, otp }, { rejectWithValue }) => {
    try {
      await ensureCsrfToken();
      const data = await authApi.verifyRegistrationOtp({ email, otp });
      return data.user;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const updateProfile = createAsyncThunk(
  'auth/updateProfile',
  async (payload, { rejectWithValue }) => {
    try {
      const data = await authApi.updateProfile(payload);
      return data.user;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const logoutUser = createAsyncThunk('auth/logoutUser', async (_, { rejectWithValue }) => {
  try {
    await authApi.logout();
    return null;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    initialized: false,
    loading: false,
    error: null,
  },
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSession.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchSession.fulfilled, (state, action) => {
        state.user = action.payload;
        state.initialized = true;
        state.loading = false;
      })
      .addCase(fetchSession.rejected, (state) => {
        state.user = null;
        state.initialized = true;
        state.loading = false;
      })
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.initialized = true;
        state.loading = false;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(startRegisterUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(startRegisterUser.fulfilled, (state) => {
        state.loading = false;
        state.error = null;
      })
      .addCase(startRegisterUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(verifyRegisterOtp.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(verifyRegisterOtp.fulfilled, (state, action) => {
        state.user = action.payload;
        state.initialized = true;
        state.loading = false;
        state.error = null;
      })
      .addCase(verifyRegisterOtp.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.user = action.payload;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.loading = false;
        state.error = null;
      })
      .addCase(logoutUser.rejected, (state) => {
        state.user = null;
        state.loading = false;
      });
  },
});

export const { clearAuthError } = authSlice.actions;
export default authSlice.reducer;
