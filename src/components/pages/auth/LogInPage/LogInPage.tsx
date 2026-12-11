import React, { useState } from 'react';
import { Anchor, Button, Container, Paper, PasswordInput, Stack, Text, TextInput, Title } from '@mantine/core';
import { Link, useNavigate, useLocation } from "react-router-dom";
import { signIn } from 'aws-amplify/auth';

interface LogInData {
    email?: string;
    password?: string;
}

type LogInErrors = {
    [key in keyof LogInData]?: string | null;
} & {
    apiError?: string | null;
};

export default function LogInPage() {
    const navigate = useNavigate();
    const location = useLocation(); // Get location to access state

    const [email, setEmail] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const [errors, setErrors] = useState<LogInErrors>({});
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

    // --- Get potential message and redirection info from location state ---
    const locationState = location.state as {
        message?: string;
        nextPath?: string;
        nextPathState?: any;
        from?: { pathname: string }; // For redirecting back after login
    } | null;
    const displayMessage = locationState?.message; // Message from confirmation page

    const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = event.currentTarget;
        if (name === 'email') setEmail(value);
        if (name === 'password') setPassword(value);
        setErrors((prev) => ({ ...prev, [name]: null, apiError: null }));
    };

    const validateForm = (): boolean => {
        const newErrors: LogInErrors = {};
        let isValid = true;
        if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) {
            newErrors.email = 'Valid email is required'; isValid = false;
        }
        if (!password.trim()) {
            newErrors.password = 'Password is required'; isValid = false;
        }
        setErrors(newErrors);
        return isValid;
    };

    // --- MODIFIED ---
    const handleLogin = async () => {
        if (isSubmitting || !validateForm()) return;

        setIsSubmitting(true);
        setErrors((prev) => ({ ...prev, apiError: null }));

        try {
            const { isSignedIn } = await signIn({
                username: email,
                password: password,
            });


            if (isSignedIn) {
                // AuthContext Hub listener will update the global state.

                // --- CHANGE: Check if we need to redirect to profile completion ---
                if (locationState?.nextPath === '/signup' && locationState?.nextPathState) {
                    navigate(locationState.nextPath, {
                        replace: true,
                        state: locationState.nextPathState // Pass the state along
                    });
                } else {
                    // Default redirect (e.g., to dashboard or original intended page)
                    const from = locationState?.from?.pathname || '/my-projects';
                    navigate(from, { replace: true });
                }
                // --- END CHANGE ---

            } else {
                setErrors({ apiError: 'Login requires additional steps (MFA not implemented).' });
                setIsSubmitting(false);
            }

        } catch (error: any) {
            let errorMessage: string;
            if (error.name === 'UserNotFoundException') { errorMessage = 'User does not exist. Please sign up.'; }
            else if (error.name === 'NotAuthorizedException') { errorMessage = 'Incorrect email or password.'; }
            else if (error.name === 'UserNotConfirmedException') {
                errorMessage = 'Account not verified. Please check your email for a verification code/link.';
                // Navigate to confirmation page if user tries to log in without confirming
                navigate('/confirm-signup', { state: { username: email } });
            } else { errorMessage = error.message || 'An unexpected error occurred.'; }
            setErrors({ apiError: errorMessage });
            setIsSubmitting(false);
        }
    };
    // --- END MODIFIED ---

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        handleLogin();
    };

    return (
        <Container size={440} py="xl">
            <Paper withBorder radius="md" p="xl" component="form" onSubmit={submit} noValidate>
                <Stack gap="md">
                    <div>
                        <Title order={1} fz="h2">Sign in</Title>
                        {displayMessage && <Text c="gray.8" fz="sm" mt={4} role="status">{displayMessage}</Text>}
                    </div>
                    <TextInput label="Email" name="email" type="email" autoComplete="email" required value={email} onChange={handleInputChange} error={errors.email} />
                    <PasswordInput label="Password" name="password" autoComplete="current-password" required value={password} onChange={handleInputChange} error={errors.password} />
                    {errors.apiError && <Text c="red.8" fz="sm" role="alert">{errors.apiError}</Text>}
                    <Button type="submit" loading={isSubmitting} fullWidth>Sign in</Button>
                    <Text fz="sm" c="gray.8" ta="center">
                        New to TeamUp? <Anchor component={Link} to="/SignUp" fz="sm">Create an account</Anchor>
                    </Text>
                </Stack>
            </Paper>
        </Container>
    );
}
