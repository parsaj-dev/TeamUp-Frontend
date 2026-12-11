import { useEffect, useState } from 'react';
import { Badge, ActionIcon, Group, Box } from '@mantine/core';
import { IconX } from '@tabler/icons-react';
import { useAuth } from '@contexts/AuthContext';

const DISMISSED_KEY = 'demoBannerDismissed';
const DISMISS_EVENT = 'demo-banner-dismissed';

/**
 * "Demo mode" pill for the demo account.
 * floating: fixed to the bottom-right corner, shown from the sm breakpoint up.
 * inline: sits in the header next to the burger on phones, where a floating pill
 *         would cover card titles and page actions.
 */
export function DemoBanner({ placement = 'floating' }: { placement?: 'floating' | 'inline' }) {
    const { userDetails } = useAuth();
    const [dismissed, setDismissed] = useState(
        () => sessionStorage.getItem(DISMISSED_KEY) === 'true'
    );

    const demoEmail = import.meta.env.VITE_DEMO_EMAIL;
    const isDemo = demoEmail && userDetails?.email === demoEmail;

    // Both placements are mounted at once; dismissing one dismisses the other.
    useEffect(() => {
        const onDismiss = () => setDismissed(true);
        window.addEventListener(DISMISS_EVENT, onDismiss);
        return () => window.removeEventListener(DISMISS_EVENT, onDismiss);
    }, []);

    if (!isDemo || dismissed) return null;

    const handleDismiss = () => {
        sessionStorage.setItem(DISMISSED_KEY, 'true');
        window.dispatchEvent(new Event(DISMISS_EVENT));
    };

    const pill = (
        <Group
            gap={2}
            wrap="nowrap"
            p={4}
            bg={placement === 'floating' ? 'var(--tu-surface)' : 'var(--tu-brand-tint)'}
            style={{
                borderRadius: 999,
                border: '1px solid var(--tu-brand-tint-strong)',
                boxShadow: placement === 'floating' ? 'var(--tu-shadow-md)' : undefined,
            }}
        >
            <Badge variant="transparent" c="var(--tu-brand-text)">
                Demo mode
            </Badge>
            <ActionIcon variant="subtle" c="var(--tu-brand-text)" size="sm" onClick={handleDismiss} aria-label="Dismiss demo mode notice">
                <IconX size={14} />
            </ActionIcon>
        </Group>
    );

    if (placement === 'inline') {
        return <Box hiddenFrom="sm" ml="auto" mr="xs">{pill}</Box>;
    }
    return (
        <Box visibleFrom="sm" style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 1000 }}>
            {pill}
        </Box>
    );
}
