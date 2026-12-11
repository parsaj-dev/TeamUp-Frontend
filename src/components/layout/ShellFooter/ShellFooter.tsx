import { ActionIcon, AppShell, Group, Text, Stack, Flex, Divider, Anchor, useComputedColorScheme, useMantineColorScheme } from "@mantine/core";
import { IconMoon, IconSun } from "@tabler/icons-react";
import { Link } from "react-router-dom";

// Fixed light ink: the footer is dark in both schemes.
const linkProps = { c: '#ced4da', fz: 'sm', underline: 'hover' } as const;

export function ShellFooter() {
    const { setColorScheme } = useMantineColorScheme();
    const scheme = useComputedColorScheme('light');
    const next = scheme === 'dark' ? 'light' : 'dark';
    return (
        <AppShell.Footer
            bg="var(--tu-footer-bg)"
            c="white"
            py="xl"
            px="var(--page-gutter)"
            styles={{
                // Footer flows with the page instead of sticking; height follows its content.
                footer: { position: 'static', height: 'auto' },
            }}
        >
            <Stack gap="md">
                <Flex
                    direction={{ base: 'column', sm: 'row' }}
                    justify="space-between"
                    align={{ base: 'flex-start', sm: 'center' }}
                    gap="xl"
                    ta="left"
                >
                    <img src="/TeamUpMonochrome.svg" alt="TeamUp" width={190} height={74} />

                    <Group gap={48} align="flex-start" wrap="wrap">
                        <Stack gap={4}>
                            <Text fw={700} mb="xs" fz="sm" tt="uppercase">About</Text>
                            <Anchor component={Link} to="/AboutUs" {...linkProps}>About TeamUp</Anchor>
                            <Anchor component={Link} to="/Privacy" {...linkProps}>Privacy and terms</Anchor>
                        </Stack>

                        <Stack gap={4}>
                            <Text fw={700} mb="xs" fz="sm" tt="uppercase">Source</Text>
                            <Anchor href="https://github.com/parsaj-dev/TeamUp-Frontend" target="_blank" rel="noopener noreferrer" {...linkProps}>Frontend repository</Anchor>
                            <Anchor href="https://github.com/parsaj-dev/TeamUp-Backend" target="_blank" rel="noopener noreferrer" {...linkProps}>Backend repository</Anchor>
                        </Stack>
                    </Group>
                </Flex>

                <Divider my="md" color="#343a40" size="xs" />

                <Group justify="space-between" wrap="nowrap">
                    <Text c="#ced4da" fz="xs">TeamUp is a SAIT capstone project.</Text>
                    <ActionIcon
                        variant="subtle"
                        size="md"
                        c="#ced4da"
                        onClick={() => setColorScheme(next)}
                        aria-label={`Switch to ${next} theme`}
                    >
                        {scheme === 'dark' ? <IconSun size={18} /> : <IconMoon size={18} />}
                    </ActionIcon>
                </Group>
            </Stack>
        </AppShell.Footer>
    );
}
