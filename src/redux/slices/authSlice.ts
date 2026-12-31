import { clearAuthData } from '@/lib/tokenManager';
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '@/services/api';

const storedUser = localStorage.getItem('user');
const storedTenant = localStorage.getItem('activeTenantId');
const storedCompany = localStorage.getItem('activeCompanyId');
const storedSelectedUser = localStorage.getItem('activeUserId');
const storedProduct = localStorage.getItem('productId');

const readStoredContextId = (value) =>
  value && value !== "undefined" && value !== "null" ? value : null;

const initialState = {
  user: storedUser ? JSON.parse(storedUser) : null,
  isAuthenticated: !!localStorage.getItem('accessToken'),
  role: storedUser ? JSON.parse(storedUser).role : null,
  activeTenantId: readStoredContextId(storedTenant),
  activeCompanyId: storedCompany && storedCompany !== "undefined" && storedCompany !== "null" ? storedCompany : null,
  activeUserId: storedSelectedUser && storedSelectedUser !== "undefined" && storedSelectedUser !== "null" ? storedSelectedUser : null,
  productId: readStoredContextId(storedProduct),
  // code of the selected company; filled in by the top-bar CompanySwitcher (not persisted)
  activeCompanyCode: null,
};

export const logout = createAsyncThunk(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.post('/auth/logout');
      console.log('Logout response:', response);
      if (response?.data && response.data.success === false) {
        return rejectWithValue(response.data.message || 'Logout failed');
      }
      return response?.data;
    } catch (err) {
      console.error('Logout error:', err);
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error?.message ||
        err?.message ||
        'Logout failed';
      return rejectWithValue(message);
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginSuccess: (state, action) => {
      const { user, meta } = action.payload;
      
      state.user = user;
      state.role = user?.role || null;
      state.isAuthenticated = true;
      
      let tenantId = null;
      if (!user?.isSA) {
        tenantId = meta?.tenantId || user?.tenantId || null;
      }
      state.activeTenantId = tenantId;
      let productId = meta?.productId || user?.productId || null
      state.productId =productId
      if(productId){
        localStorage.removeItem('productId');
        localStorage.setItem('productId', productId);
      } else {
        localStorage.removeItem('productId');
      }
      localStorage.setItem('user', JSON.stringify(user));
      if (tenantId) {
        localStorage.setItem('activeTenantId', tenantId);
      } else {
        localStorage.removeItem('activeTenantId');
      }
    },
    setActiveContext: (state, action) => {
      const { tenantId, tenantName, productId } = action.payload;
      state.activeTenantId = tenantId;
      state.productId = productId;
      state.activeCompanyId = null;
      state.activeCompanyCode = null;
      localStorage.removeItem('activeCompanyId');
      if (tenantId) {
        localStorage.setItem('activeTenantId', tenantId);
      } else {
        localStorage.removeItem('activeTenantId');
      }
      if (tenantName) {
        localStorage.setItem('activeTenantName', tenantName);
      } else {
        localStorage.removeItem('activeTenantName');
      }
      if (productId) {
        localStorage.setItem('productId', productId);
      } else {
        localStorage.removeItem('productId');
      }
    },
    sessionRestored: (state, action) => {
      // Restore context persisted alongside the access token in other tabs.
      state.user = action.payload;
      state.role = action.payload?.role || null;
      state.isAuthenticated = true;
      state.activeTenantId = readStoredContextId(localStorage.getItem('activeTenantId'));
      state.productId = readStoredContextId(localStorage.getItem('productId'));
    },
    sessionExpired: (state) => {
      state.user = null;
      state.role = null;
      state.isAuthenticated = false;
      state.activeTenantId = null;
      state.activeCompanyId = null;
      state.activeCompanyCode = null;
      state.activeUserId = null;
      state.productId = null;
      clearAuthData();
      [
        'activeTenantId', 'activeCompanyId', 'activeUserId', 'productId', 'activeTenantName', 'user',
        'refreshToken', 'selectedTenant', 'session_update', 'loginUser',
        'loginUserData', 'redirectAfterLogin',
      ].forEach((key) => localStorage.removeItem(key));
    },
    setActiveCompany: (state, action) => {
      state.activeCompanyId = action.payload;
      state.activeCompanyCode = null;
      if (action.payload) {
        localStorage.setItem('activeCompanyId', action.payload);
      } else {
        localStorage.removeItem('activeCompanyId');
      }
    },
    setActiveCompanyCode: (state, action) => {
      state.activeCompanyCode = action.payload ? String(action.payload).trim().toUpperCase() : null;
    },
    setActiveUser: (state, action) => {
      state.activeUserId = action.payload;
      if (action.payload) {
        localStorage.setItem('activeUserId', action.payload);
      } else {
        localStorage.removeItem('activeUserId');
      }
    },
    updateUser: (state, action) => {
      state.user = { ...state.user, ...action.payload };
      localStorage.setItem('user', JSON.stringify(state.user));
    }
  },
  extraReducers: (builder) => {
    // fulfilled OR rejected: when the session was revoked elsewhere the API call
    // 401s, but the local state must still be cleared.
    builder.addMatcher((action) => logout.fulfilled.match(action) || logout.rejected.match(action), (state) => {
      state.user = null;
      state.role = null;
      state.isAuthenticated = false;
      state.activeTenantId = null;
      state.activeCompanyId = null;
      state.activeCompanyCode = null;
      state.productId = null;

      clearAuthData(); 
      localStorage.removeItem('activeTenantId');
      localStorage.removeItem('productId');
      localStorage.removeItem('activeTenantName');
      localStorage.removeItem('activeCompanyId');
      localStorage.removeItem('user');
      localStorage.removeItem('activeUserId');
      localStorage.removeItem('dynamic-primary-color');
      localStorage.removeItem('epr_suggested');
      localStorage.removeItem('hasAnyPermission');
      localStorage.removeItem('loginUser');
      localStorage.removeItem('loginUserData');
      localStorage.removeItem('redirectAfterLogin');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('selectedTenant');
      localStorage.removeItem('session_update');
      localStorage.removeItem('sidebarExpandedSection');
      localStorage.removeItem('tableSortOrder_Block');
      localStorage.removeItem('theme');
      localStorage.removeItem('token');
      localStorage.removeItem('tokenExpiration');
    });
  },
});

export const { loginSuccess, sessionRestored, sessionExpired, setActiveContext, setActiveCompany, setActiveCompanyCode, setActiveUser, updateUser } = authSlice.actions;
export default authSlice.reducer;
