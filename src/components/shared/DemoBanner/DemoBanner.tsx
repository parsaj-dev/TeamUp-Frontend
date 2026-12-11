import { useState } from 'react';
import { ActionIcon, Group, Text } from '@mantine/core';
import { IconX } from '@tabler/icons-react';
import { useAuth } from '@contexts/AuthContext';

const DISMISSED_KEY = 'demoBannerDismissed';

/** Shown while signed in to the shared demo account, so visitors know what they are looking at. */
export function DemoBanner() {
    const { userDetails } = useAuth();
    const [dismissed, setDismissed] = useState(() => sessionStorage.getItem(DISMISSED_KEY) === 'true');

    const demoEmail = import.meta.env.VITE_DEMO_EMAIL;
    if (!demoEmail || userDetails?.email !== demoEmail || dismissed) return null;

    return (
        <Group justify="space-between" wrap="nowrap" gap="sm" px="md" py={6} bg="mainBlue.0" data-testid="demo-banner"
               style={{ borderBottom: '1px solid var(--mantine-color-mainBlue-2)', marginInline: 'calc(var(--page-gutter) * -1)' }}>
            <Text fz="sm" c="dark.9">You are using the shared demo account. Anything you change is visible to other visitors.</Text>
            <ActionIcon
                variant="subtle" color="dark" size="sm" aria-label="Dismiss demo notice"
                onClick={() => { sessionStorage.setItem(DISMISSED_KEY, 'true'); setDismissed(true); }}
            >
                <IconX size={14} />
            </ActionIcon>
        </Group>
    );
}
