import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Button, Group, Stack, Text, Title } from '@mantine/core';

interface Props {
    children: ReactNode;
    /** Changing this value clears the error, e.g. the current pathname. */
    resetKey?: string;
}

interface State {
    hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
    state: State = { hasError: false };

    static getDerivedStateFromError(): State {
        return { hasError: true };
    }

    componentDidCatch(error: Error, info: ErrorInfo) {
        // Kept for developers; nothing is sent anywhere.
        if (import.meta.env.DEV) console.error(error, info.componentStack);
    }

    componentDidUpdate(prev: Props) {
        if (this.state.hasError && prev.resetKey !== this.props.resetKey) {
            this.setState({ hasError: false });
        }
    }

    render() {
        if (!this.state.hasError) return this.props.children;
        return (
            <Stack align="center" gap="md" py={80} ta="center" role="alert">
                <Title order={1} fz="h2">Something went wrong on this page</Title>
                <Text c="gray.7" maw={460}>
                    The page hit an unexpected error. Reloading usually fixes it, and your work on other pages is not affected.
                </Text>
                <Group>
                    <Button onClick={() => window.location.reload()}>Reload page</Button>
                    <Button variant="default" component="a" href="/">Go to home</Button>
                </Group>
            </Stack>
        );
    }
}
