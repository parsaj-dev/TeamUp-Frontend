import { ActionIcon, type ActionIconProps, useComputedColorScheme, useMantineColorScheme } from '@mantine/core';
import { IconMoon, IconSun } from '@tabler/icons-react';

/**
 * Switches between the light and dark schemes. The choice is saved by Mantine
 * (localStorage "mantine-color-scheme-value") and wins over the system setting.
 */
export function ThemeToggle(props: ActionIconProps) {
    const { setColorScheme } = useMantineColorScheme();
    const scheme = useComputedColorScheme('dark');
    const next = scheme === 'dark' ? 'light' : 'dark';
    return (
        <ActionIcon
            variant="default"
            size="lg"
            radius="xl"
            onClick={() => setColorScheme(next)}
            aria-label={`Switch to ${next} theme`}
            title={`Switch to ${next} theme`}
            className="tu-theme-toggle"
            {...props}
        >
            {scheme === 'dark' ? <IconSun size={18} /> : <IconMoon size={18} />}
        </ActionIcon>
    );
}
