import { Button, Group, Stack, Text, ThemeIcon, Title } from '@mantine/core';
import { IconCheck } from '@tabler/icons-react';
import { Link, Navigate, useLocation } from 'react-router-dom';

/** Confirmation shown after applying to a project. Reached only through navigation with route state. */
export default function SuccessPage() {
    const location = useLocation();
    const action = (location.state as { action?: string } | null)?.action;
    if (!action) return <Navigate to="/" replace />;

    return (
        <Stack align="center" gap="md" py={80} ta="center">
            <ThemeIcon size={64} radius="xl" color="green" variant="light" aria-hidden>
                <IconCheck size={36} />
            </ThemeIcon>
            <Title order={1} fz="h2">Application sent</Title>
            <Text c="gray.7" maw={420}>
                The project owner will see your application. You can follow its status on your applications page.
            </Text>
            <Group>
                <Button component={Link} to="/my-applications">View my applications</Button>
                <Button component={Link} to="/discover" variant="default">Keep browsing</Button>
            </Group>
        </Stack>
    );
}
