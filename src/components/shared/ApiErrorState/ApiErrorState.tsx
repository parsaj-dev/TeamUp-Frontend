import { Alert, Button, Paper, Stack, Text } from '@mantine/core';
import { IconCloudOff, IconRefresh } from '@tabler/icons-react';
import { UNREACHABLE_MESSAGE } from '@utils/apiClient';

interface ApiErrorStateProps {
    /** Message from getErrorMessage / ApiError. */
    message: string;
    onRetry?: () => void;
    /** Smaller inline variant for sections inside a page. */
    compact?: boolean;
}

const UNREACHABLE_PATTERNS = [UNREACHABLE_MESSAGE, 'took too long to respond'];

export function isUnreachableMessage(message: string | null | undefined): boolean {
    return !!message && UNREACHABLE_PATTERNS.some((p) => message.includes(p));
}

/**
 * One calm state for a failed load. Connectivity problems get the "can't reach the server" panel
 * with a retry button; anything else is shown as a plain inline message with the server's reason.
 */
export function ApiErrorState({ message, onRetry, compact = false }: ApiErrorStateProps) {
    if (isUnreachableMessage(message)) {
        return (
            <Paper withBorder radius="md" p={compact ? 'md' : 'xl'} role="status" data-testid="api-unreachable">
                <Stack align="center" gap="xs" ta="center">
                    <IconCloudOff size={compact ? 28 : 36} stroke={1.5} aria-hidden color="var(--mantine-color-gray-7)" />
                    <Text fw={600} fz={compact ? 'md' : 'lg'}>Can't reach the TeamUp server right now</Text>
                    <Text c="gray.7" fz="sm" maw={420}>
                        Check your connection and try again. If it keeps happening, the server may be down for maintenance.
                    </Text>
                    {onRetry && (
                        <Button variant="default" size="sm" leftSection={<IconRefresh size={16} />} onClick={onRetry} mt="xs">
                            Retry
                        </Button>
                    )}
                </Stack>
            </Paper>
        );
    }
    return (
        <Alert color="red" variant="light" radius="md" role="alert" data-testid="api-error">
            <Stack gap="xs" align="flex-start">
                <Text fz="sm">{message}</Text>
                {onRetry && (
                    <Button variant="default" size="xs" onClick={onRetry}>
                        Try again
                    </Button>
                )}
            </Stack>
        </Alert>
    );
}
