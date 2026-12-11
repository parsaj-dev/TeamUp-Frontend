import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { getCurrentUser, fetchAuthSession, signOut, type AuthUser } from 'aws-amplify/auth';
import { Hub } from 'aws-amplify/utils';
import { apiClient } from '@utils/apiClient'; // Import apiClient
import { UserDto } from '../types/api'; // Import UserDto type

// Define the shape of the context data
interface AuthContextType {
    isAuthenticated: boolean;
    user: AuthUser | null; // Cognito user object
    userDetails: UserDto | null; // User details from our backend DB
    tokens: { idToken?: string; accessToken?: string } | null;
    isLoading: boolean; // True during initial check AND subsequent checks
    initialCheckComplete: boolean; // True once the first checkAuthStatus has finished
    checkAuthStatus: () => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<AuthUser | null>(null);
    const [userDetails, setUserDetails] = useState<UserDto | null>(null); // State for backend user details
    const [tokens, setTokens] = useState<{ idToken?: string; accessToken?: string } | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [initialCheckComplete, setInitialCheckComplete] = useState<boolean>(false);

    // Function to fetch user details from backend API
    const fetchUserDetails = async () => {
        try {
            // Assuming apiClient handles adding the auth token
            const data = await apiClient<UserDto>('/users/me');
            setUserDetails(data);
        } catch (error) {
            // Don't clear auth state here, just failed to get details
            setUserDetails(null);
        }
    };

    const checkAuthStatus = useCallback(async () => {
        setIsLoading(true);
        let isAuthenticated = false; // Track if authentication succeeds
        try {
            const currentUser = await getCurrentUser();
            const session = await fetchAuthSession({ forceRefresh: false });
            setUser(currentUser);
            setTokens({
                idToken: session.tokens?.idToken?.toString(),
                accessToken: session.tokens?.accessToken?.toString(),
            });
            isAuthenticated = true; // Mark as authenticated
        } catch (error) {
            setUser(null);
            setTokens(null);
            setUserDetails(null); // Clear backend details if auth fails
            isAuthenticated = false;
        } finally {
            // Fetch backend details ONLY if Cognito auth succeeded
            if (isAuthenticated) {
                await fetchUserDetails(); // Fetch details after confirming auth
            }
            setIsLoading(false);
            setInitialCheckComplete(true);
        }
    }, []); // Removed fetchUserDetails from dependencies

    useEffect(() => {
        checkAuthStatus();
    }, [checkAuthStatus]);

    useEffect(() => {
        const hubListener = (data: { payload: { event: string } }) => {
            switch (data.payload.event) {
                case 'signedIn':
                    checkAuthStatus(); // This will now also trigger fetchUserDetails if auth succeeds
                    break;
                case 'signedOut':
                    setUser(null); setTokens(null); setUserDetails(null); setIsLoading(false);
                    break;
                case 'tokenRefresh':
                    checkAuthStatus(); // Re-check to potentially update details if needed
                    break;
                case 'tokenRefresh_failure':
                    setUser(null); setTokens(null); setUserDetails(null); setIsLoading(false);
                    break;
                default:
                    break;
            }
        };
        const unsubscribe = Hub.listen('auth', hubListener);
        return () => { unsubscribe(); };
    }, [checkAuthStatus]);

    const logout = async () => {
        try {
            await signOut({ global: true });
            // Hub listener will clear state
        } catch (error) {
            setUser(null); setTokens(null); setUserDetails(null); setIsLoading(false); // Force clear state
        }
    };

    // Determine final authentication status based on checks and user object
    const finalIsAuthenticated = initialCheckComplete && !isLoading && !!user;

    return (
        <AuthContext.Provider value={{
            isAuthenticated: finalIsAuthenticated, // Use derived value
            user,
            userDetails, // Provide backend user details
            tokens,
            isLoading,
            initialCheckComplete,
            checkAuthStatus,
            logout
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = (): AuthContextType => {
    const context = useContext(AuthContext);
    if (!context) { throw new Error('useAuth must be used within an AuthProvider'); }
    return context;
};