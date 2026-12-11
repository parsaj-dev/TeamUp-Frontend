import { useCallback, useState } from 'react';
import { signIn } from 'aws-amplify/auth';
import { useNavigate } from 'react-router-dom';

const demoEmail = import.meta.env.VITE_DEMO_EMAIL as string | undefined;
const demoPassword = import.meta.env.VITE_DEMO_PASSWORD as string | undefined;

function describe(error: unknown): string {
    const name = (error as { name?: string } | null)?.name;
    if (name === 'NetworkError' || (error instanceof TypeError)) {
        return "Couldn't reach the sign-in service. Check your connection and try again.";
    }
    if (name === 'NotAuthorizedException' || name === 'UserNotFoundException') {
        return 'The demo account is not available right now. You can still browse projects without signing in.';
    }
    return "The demo couldn't start. Please try again in a moment.";
}

/** Signs in to the shared demo account. Never throws; failures are returned as a readable message. */
export function useDemoLogin() {
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const start = useCallback(async () => {
        if (isLoading) return;
        setError(null);
        if (!demoEmail || !demoPassword) {
            setError('The demo account is not configured for this deployment.');
            return;
        }
        setIsLoading(true);
        try {
            try {
                await signIn({ username: demoEmail, password: demoPassword });
            } catch (e) {
                // A stale session from an earlier visit counts as already signed in.
                if ((e as { name?: string })?.name !== 'UserAlreadyAuthenticatedException') throw e;
            }
            navigate('/discover');
        } catch (e) {
            setError(describe(e));
        } finally {
            setIsLoading(false);
        }
    }, [isLoading, navigate]);

    return { start, isLoading, error };
}
