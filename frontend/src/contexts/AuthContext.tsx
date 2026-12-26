import {
    createContext,
    useContext,
    useEffect,
    useState,
} from 'react';

import { User } from '../models/user.model';
import authService from '../services/auth.service';
import userService from '../services/user.service';

interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (username: string, password: string) => Promise<void>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({
    children,
}: {
    children: React.ReactNode;
}) {
    const [user, setUser] = useState<User | null>(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        let isMounted = true;

        const restoreSession = async () => {
            const token = authService.getToken();

            if (!token) {
                if (isMounted) {
                    setIsLoading(false);
                }
                return;
            }

            try {
                const currentUser = await userService.getCurrentUser();

                if (isMounted) {
                    setUser(currentUser);
                    setIsAuthenticated(true);
                }
            } catch (error) {
                const status = (
                    error as {
                        response?: {
                            status?: number;
                        };
                    }
                )?.response?.status;

                // An expired or invalid token should be discarded.
                if (status === 401) {
                    authService.logout();
                }

                if (isMounted) {
                    setUser(null);
                    setIsAuthenticated(false);
                }
            } finally {
                if (isMounted) {
                    setIsLoading(false);
                }
            }
        };

        restoreSession();

        return () => {
            isMounted = false;
        };
    }, []);

    const login = async (
        username: string,
        password: string
    ): Promise<void> => {
        const response = await authService.login({
            username,
            password,
        });

        setUser(response.user);
        setIsAuthenticated(true);
    };

    const logout = (): void => {
        authService.logout();
        setUser(null);
        setIsAuthenticated(false);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                isAuthenticated,
                isLoading,
                login,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth(): AuthContextType {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }

    return context;
}