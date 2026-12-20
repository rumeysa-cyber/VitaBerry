
import {
  createContext,
  useState,
} from 'react';

import {
  login as loginRequest,
  register as registerRequest,
} from '../api/authApi';

export const AuthContext = createContext(null);

function getStoredUser() {
  try {
    const token = sessionStorage.getItem('vitaberry_token');
    const user = sessionStorage.getItem('vitaberry_user');

    if (!token || !user) {
      return null;
    }

    const payload = JSON.parse(
      atob(
        token.split('.')[1]
          .replace(/-/g, '+')
          .replace(/_/g, '/')
      )
    );

    if (payload.exp * 1000 <= Date.now()) {
      sessionStorage.removeItem('vitaberry_token');
      sessionStorage.removeItem('vitaberry_user');
      return null;
    }

    return JSON.parse(user);
  } catch {
    sessionStorage.removeItem('vitaberry_token');
    sessionStorage.removeItem('vitaberry_user');
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser);

  function saveSession(data) {
    const userData = {
      id: data.userId,
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      role: data.role,
    };

    sessionStorage.setItem(
      'vitaberry_token',
      data.token
    );

    sessionStorage.setItem(
      'vitaberry_user',
      JSON.stringify(userData)
    );

    setUser(userData);

    return userData;
  }

  async function login(credentials) {
    const data = await loginRequest(credentials);

    return saveSession(data);
  }

  async function register(userData) {
    const data = await registerRequest(userData);

    return saveSession(data);
  }

  function logout() {
    sessionStorage.removeItem('vitaberry_token');
    sessionStorage.removeItem('vitaberry_user');

    setUser(null);
  }
  function updateSessionProfile(profile) {
  if (!user || user.id !== profile.id) return;

  const updatedUser = {
    ...user,
    firstName: profile.firstName,
    lastName: profile.lastName,
    phone: profile.phone,
  };

  sessionStorage.setItem(
    'vitaberry_user',
    JSON.stringify(updatedUser)
  );

  setUser(updatedUser);
}

  const isAuthenticated = Boolean(user);
  const isAdmin = user?.role === 'ADMIN';
  const isCustomer = user?.role === 'CUSTOMER';

  return (
   <AuthContext.Provider
  value={{
    user,
    login,
    register,
    logout,
    updateSessionProfile,
    isAuthenticated,
    isAdmin,
    isCustomer,
  }}
>
  {children}
</AuthContext.Provider>
  );
}
