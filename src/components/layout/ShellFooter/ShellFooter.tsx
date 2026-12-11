import { AppShell, Group, Text, Stack, Flex, Divider, Anchor } from "@mantine/core";
import { Link } from "react-router-dom";

const linkProps = { c: 'gray.4', fz: 'sm', underline: 'hover' } as const;

export function ShellFooter() {
    return (
        <AppShell.Footer
            bg="black"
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

                    <Group gap={50} align="flex-start" wrap="wrap">
                        <Stack gap={5}>
                            <Text fw={700} mb="xs" fz="sm" tt="uppercase">About</Text>
                            <Anchor component={Link} to="/AboutUs" {...linkProps}>About TeamUp</Anchor>
                            <Anchor component={Link} to="/Privacy" {...linkProps}>Privacy and terms</Anchor>
                        </Stack>

                        <Stack gap={5}>
                            <Text fw={700} mb="xs" fz="sm" tt="uppercase">Source</Text>
                            <Anchor href="https://github.com/parsaj-dev/TeamUp-Frontend" target="_blank" rel="noopener noreferrer" {...linkProps}>Frontend repository</Anchor>
                            <Anchor href="https://github.com/parsaj-dev/TeamUp-Backend" target="_blank" rel="noopener noreferrer" {...linkProps}>Backend repository</Anchor>
                        </Stack>
                    </Group>
                </Flex>

                <Divider my="md" color="gray.8" size="xs" />

                <Text c="gray.4" fz="xs">TeamUp is a SAIT capstone project.</Text>
            </Stack>
        </AppShell.Footer>
    );
}
