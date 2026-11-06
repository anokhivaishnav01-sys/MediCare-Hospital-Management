import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react';

import {
  authAPI,
  setAccessToken,
  registerAuthFailureHandler,
} from '../services/api';

import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const storedUser = sessionStorage.getItem('user');

    try {
      return storedUser
        ? JSON.parse(storedUser)
        : null;
    } catch {
      sessionStorage.removeItem('user');
      return null;
    }
  });

  const [loading, setLoading] = useState(true);
  const [isInitialized, setIsInitialized] = useState(false);

  const clearSession = useCallback(() => {
    setAccessToken(null);
    setUser(null);
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('refreshToken');
  }, []);

  useEffect(() => {
    registerAuthFailureHandler(clearSession);

    const restoreSession = async () => {
      const refreshToken =
        sessionStorage.getItem('refreshToken');

      if (!refreshToken) {
        setLoading(false);
        setIsInitialized(true);
        return;
      }

      try {
        const { data } =
          await authAPI.refresh();

        setAccessToken(data.accessToken);

        if (data.refreshToken) {
          sessionStorage.setItem(
            'refreshToken',
            data.refreshToken,
          );
        }

        setUser(data.user);

        sessionStorage.setItem(
          'user',
          JSON.stringify(data.user),
        );
      } catch (error) {
        console.error(
          'Session restore failed:',
          error,
        );

        clearSession();
      } finally {
        setLoading(false);
        setIsInitialized(true);
      }
    };

    restoreSession();
  }, [clearSession]);

  const login = useCallback(
    async (email, password) => {
      try {
        const { data } =
          await authAPI.login({
            email,
            password,
          });

        setAccessToken(data.accessToken);

        if (data.refreshToken) {
          sessionStorage.setItem(
            'refreshToken',
            data.refreshToken,
          );
        }

        setUser(data.user);

        sessionStorage.setItem(
          'user',
          JSON.stringify(data.user),
        );

        toast.success(
          `Welcome back, ${data.user.name}!`,
        );

        return {
          success: true,
          user: data.user,
        };
      } catch (error) {
        const message =
          error.response?.data?.message ||
          'Login failed';

        toast.error(message);

        return {
          success: false,
          message,
        };
      }
    },
    [],
  );

  const register = useCallback(
    async (formData) => {
      try {
        const { data } =
          await authAPI.register(formData);

        toast.success(
          'Account created successfully!',
        );

        return {
          success: true,
          user: data.user,
          email:
            data.user?.email ||
            formData.email,
          message:
            data.message ||
            'Registration successful.',
        };
      } catch (error) {
        const validationMessages = error.response?.data?.errors
          ?.map((item) => item.message)
          .join(', ');

        const message =
          validationMessages ||
          error.response?.data?.message ||
          error.message ||
          'Registration failed';

        console.error('Registration error:', error.response?.data || error);
        toast.error(message);

        return {
          success: false,
          message,
        };
      }
    },
    [],
  );

  const logout = useCallback(async () => {
    try {
      if (user) {
        await authAPI.logout();
      }
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      clearSession();
      toast.success('Logged out successfully');
    }
  }, [clearSession, user]);

  const logoutAllDevices = useCallback(
    async () => {
      try {
        await authAPI.logoutAll();
      } catch (error) {
        console.error(
          'Logout all failed:',
          error,
        );
      } finally {
        clearSession();
        toast.success(
          'Logged out of all devices',
        );
      }
    },
    [clearSession],
  );

  const updateUser = useCallback(
    (updatedUser) => {
      setUser(updatedUser);

      sessionStorage.setItem(
        'user',
        JSON.stringify(updatedUser),
      );
    },
    [],
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isInitialized,
        isAuthenticated: Boolean(user),

        login,
        register,
        logout,
        logoutAllDevices,
        updateUser,

        isAdmin: user?.role === 'admin',
        isDoctor: user?.role === 'doctor',
        isPatient: user?.role === 'patient',
        isReceptionist:
          user?.role === 'receptionist',
        isNurse: user?.role === 'nurse',
        isPharmacist:
          user?.role === 'pharmacist',
        isLabTechnician:
          user?.role === 'lab-technician',
        isAccountant:
          user?.role === 'accountant',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      'useAuth must be used within AuthProvider',
    );
  }

  return context;
};

export default AuthContext;
