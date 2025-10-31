import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, AuthState, LoginCredentials, RegisterCredentials } from '@/types/auth';
import { toast } from 'sonner';

interface StoredUser extends User {
  password: string;
}

interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials) => Promise<boolean>;
  register: (credentials: RegisterCredentials) => Promise<boolean>;
  logout: () => void;
  isAdmin: () => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Default admin account
const DEFAULT_ADMIN = {
  id: 'admin-1',
  email: 'admin@shoestore.com',
  name: 'Store Administrator',
  role: 'admin' as const,
  createdAt: new Date().toISOString()
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true
  });

  useEffect(() => {
    // Check for existing session
    const savedUser = localStorage.getItem('shoestore_user');
    if (savedUser) {
      try {
        const user = JSON.parse(savedUser);
        setAuthState({
          user,
          isAuthenticated: true,
          isLoading: false
        });
      } catch (error) {
        localStorage.removeItem('shoestore_user');
        setAuthState(prev => ({ ...prev, isLoading: false }));
      }
    } else {
      setAuthState(prev => ({ ...prev, isLoading: false }));
    }
  }, []);

  const login = async (credentials: LoginCredentials): Promise<boolean> => {
    try {
      // Check for admin login
      if (credentials.email === 'admin@shoestore.com' && credentials.password === 'admin123') {
        const user = DEFAULT_ADMIN;
        localStorage.setItem('shoestore_user', JSON.stringify(user));
        setAuthState({
          user,
          isAuthenticated: true,
          isLoading: false
        });
        toast.success('Welcome back, Administrator!');
        return true;
      }

      // Check registered users
      const users: StoredUser[] = JSON.parse(localStorage.getItem('shoestore_users') || '[]');
      const user = users.find((u: StoredUser) => 
        u.email === credentials.email && u.password === credentials.password
      );

      if (user) {
        const { password, ...userWithoutPassword } = user;
        localStorage.setItem('shoestore_user', JSON.stringify(userWithoutPassword));
        setAuthState({
          user: userWithoutPassword,
          isAuthenticated: true,
          isLoading: false
        });
        toast.success(`Welcome back, ${user.name}!`);
        return true;
      }

      toast.error('Invalid email or password');
      return false;
    } catch (error) {
      toast.error('Login failed. Please try again.');
      return false;
    }
  };

  const register = async (credentials: RegisterCredentials): Promise<boolean> => {
    try {
      if (credentials.password !== credentials.confirmPassword) {
        toast.error('Passwords do not match');
        return false;
      }

      if (credentials.password.length < 6) {
        toast.error('Password must be at least 6 characters long');
        return false;
      }

      // Check if user already exists
      const users: StoredUser[] = JSON.parse(localStorage.getItem('shoestore_users') || '[]');
      if (users.some((u: StoredUser) => u.email === credentials.email)) {
        toast.error('An account with this email already exists');
        return false;
      }

      // Create new user
      const newUser: StoredUser = {
        id: `user-${Date.now()}`,
        email: credentials.email,
        name: credentials.name,
        password: credentials.password, // In real app, this would be hashed
        role: 'user' as const,
        createdAt: new Date().toISOString()
      };

      users.push(newUser);
      localStorage.setItem('shoestore_users', JSON.stringify(users));

      // Auto-login after registration
      const { password, ...userWithoutPassword } = newUser;
      localStorage.setItem('shoestore_user', JSON.stringify(userWithoutPassword));
      setAuthState({
        user: userWithoutPassword,
        isAuthenticated: true,
        isLoading: false
      });

      toast.success('Account created successfully!');
      return true;
    } catch (error) {
      toast.error('Registration failed. Please try again.');
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem('shoestore_user');
    setAuthState({
      user: null,
      isAuthenticated: false,
      isLoading: false
    });
    toast.success('Logged out successfully');
  };

  const isAdmin = () => {
    return authState.user?.role === 'admin';
  };

  return (
    <AuthContext.Provider value={{
      ...authState,
      login,
      register,
      logout,
      isAdmin
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}