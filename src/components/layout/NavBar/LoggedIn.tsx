import { Avatar, Box, Button, Divider, Group, Menu, Stack, Title, Skeleton } from "@mantine/core";
import { useNavigate } from 'react-router-dom';
import { useAuth } from "@contexts/AuthContext";
import { getUserDisplayName } from "@utils/userDisplay";
import {
    IconLayoutDashboardFilled,
    IconLogout,
    IconSettings,
    IconUser,
    IconInbox
} from "@tabler/icons-react";

interface LoggedInProps {
    // "vertical" lays the menu out as a full-width list for the mobile drawer.
    orientation?: 'horizontal' | 'vertical';
    onNavigate?: () => void;
}

export function LoggedIn({ orientation = 'horizontal', onNavigate }: LoggedInProps) {
    const navigate = useNavigate();
    // Get userDetails and the specific isLoading flag from context
    const { logout, userDetails, isLoading, initialCheckComplete } = useAuth();

    // --- Get username and avatar from userDetails ---
    const displayName = userDetails ? getUserDisplayName(userDetails) : '';

    // Get avatar URL from profile within userDetails
    // const avatarUrl = userDetails?.profile?.avatarUrl;
    const avatarUrl='/avatar-blue.svg';
    // --- END MODIFIED ---

    // Determine if we should show loading skeletons
    const showLoadingState = isLoading || !initialCheckComplete;

    // Wrap navigation so the drawer can close itself after a tap.
    const go = (path: string) => {
        navigate(path);
        onNavigate?.();
    };

    // --- Mobile drawer: flat, full-width list instead of an avatar dropdown ---
    if (orientation === 'vertical') {
        return (
            <Stack gap="xs">
                <Group gap="sm" px="xs" pb="xs" wrap="nowrap">
                    {showLoadingState ? (
                        <Skeleton height={42} circle />
                    ) : (
                        <Avatar src={avatarUrl || undefined} alt="Profile Avatar" size={40} color="mainPurple.1" />
                    )}
                    {showLoadingState ? (
                        <Skeleton height={16} width={120} />
                    ) : (
                        <Title order={2} c="black">{displayName || 'User'}</Title>
                    )}
                </Group>
                <Divider />
                <Button
                        variant="subtle"
                        color="black" c="var(--mantine-color-black)"
                        justify="flex-start"
                        fullWidth
                        onClick={() => go("/Discover")}>Discover</Button>
                <Button
                        variant="subtle"
                        color="black" c="var(--mantine-color-black)"
                        justify="flex-start"
                        fullWidth
                        leftSection={<IconLayoutDashboardFilled color="var(--tu-brand-text)" size={21} />}
                        onClick={() => go("/my-projects")}>My Projects</Button>
                <Button
                        variant="subtle"
                        color="black" c="var(--mantine-color-black)"
                        justify="flex-start"
                        fullWidth
                        onClick={() => { onNavigate?.(); }}>Messages</Button>
                <Button
                        variant="subtle"
                        color="black" c="var(--mantine-color-black)"
                        justify="flex-start"
                        fullWidth
                        leftSection={<IconInbox size={21} />}
                        onClick={() => go("/my-applications")}>My Applications</Button>
                <Button
                        variant="subtle"
                        color="black" c="var(--mantine-color-black)"
                        justify="flex-start"
                        fullWidth
                        leftSection={<IconUser size={22} />}
                        onClick={() => go("/profile")}>My Profile</Button>
                <Divider />
                <Button
                        variant="subtle"
                        color="black" c="var(--mantine-color-black)"
                        justify="flex-start"
                        fullWidth
                        leftSection={<IconLogout color="var(--mantine-color-red-8)" size={22} />}
                        onClick={() => { logout(); onNavigate?.(); }}>Logout</Button>
                <Button
                        variant="subtle"
                        color="black" c="var(--mantine-color-black)"
                        justify="flex-start"
                        fullWidth
                        leftSection={<IconSettings size={22} />}>Settings</Button>
            </Stack>
        );
    }

    return (
        <Group h="100%" p={0} justify="flex-end" gap="xl" wrap="nowrap">
            <Button
                    variant="subtle"
                    color="black" c="var(--mantine-color-black)"
                    size="md"
                    onClick={() => navigate("/Discover")}>Discover</Button>
            <Button
                    variant="subtle"
                    color="black" c="var(--mantine-color-black)"
                    size="md"
                    onClick={() => navigate("/my-projects")}>My Projects</Button>
            <Button
                    variant="subtle"
                    color="black" c="var(--mantine-color-black)"
                    size="md"
                    onClick={() => {}}>Messages</Button>
            <Menu
                  position="bottom"
                  withinPortal
                  width="250px"
                  trigger="click-hover"
                  styles={{
                      dropdown: { border: 'none', boxShadow: '0 0 25px rgba(0, 0, 0, 0.2)' }
                  }}>
                <Menu.Target>
                    {/* Show Skeleton while loading user details */}
                    {showLoadingState ? (
                        <Skeleton height={42} circle />
                    ) : (
                        <Avatar role="button" tabIndex={0} aria-label="Account menu" src={avatarUrl || undefined} alt="Profile Avatar" size={40} style={{ cursor: 'pointer' }} color="mainPurple.1" />
                    )}
                </Menu.Target>
                <Menu.Dropdown>
                    <Box pb="xs" ta="right"></Box>
                    <Menu.Label pb="sm">
                        {/* Show Skeleton while loading */}
                        {showLoadingState ? (
                            <Skeleton height={16} width="70%" />
                        ) : (
                            <Title order={2} c="black">
                                {displayName || 'User'} {/* Fallback if name somehow empty */}
                            </Title>
                        )}
                    </Menu.Label>
                    <Menu.Divider pb="xs" w="90%" m="0 auto"/>
                    <Menu.Item pb="xs" pl="lg" leftSection={<IconLayoutDashboardFilled color="var(--tu-brand-text)" size={21} style={{marginBottom: "2px"}}/>}
                               onClick={() => navigate("/my-projects")}>My Projects</Menu.Item>
                    <Menu.Item pb="xs" pl="lg" leftSection={<IconInbox size={21} style={{marginBottom: "2px"}}/>}
                               onClick={() => navigate("/my-applications")}>My Applications</Menu.Item>

                    <Menu.Item pb="xs" pl="lg" leftSection={<IconUser size={22} style={{marginBottom: "2px"}}/>}
                               onClick={() => navigate("/profile")}>My Profile</Menu.Item>
                    <Menu.Divider pb="xs"  w="90%" m="0 auto"/>
                    <Menu.Item  pb="xs" pl="lg" onClick={logout} leftSection={<IconLogout color="var(--mantine-color-red-8)" size={22} style={{marginBottom: "2px", marginLeft: "3px"}}/>}>Logout</Menu.Item>
                    <Menu.Item fw={400} pb="xs" pl="lg" leftSection={<IconSettings size={22} style={{marginBottom: "2px", marginLeft: "1px"}}/>}>Settings</Menu.Item>
                </Menu.Dropdown>
            </Menu>
        </Group>
    );
}
