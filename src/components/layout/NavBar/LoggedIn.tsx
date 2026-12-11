import { Avatar, Button, Divider, Group, Menu, Skeleton, Stack, Text, UnstyledButton } from "@mantine/core";
import { Link, useNavigate } from 'react-router-dom';
import { IconInbox, IconLayoutDashboard, IconLogout, IconUser } from "@tabler/icons-react";
import { useAuth } from "@contexts/AuthContext";
import { getUserDisplayName } from "@utils/userDisplay";

interface LoggedInProps {
    // "vertical" lays the menu out as a full-width list for the mobile drawer.
    orientation?: 'horizontal' | 'vertical';
    onNavigate?: () => void;
}

export function LoggedIn({ orientation = 'horizontal', onNavigate }: LoggedInProps) {
    const navigate = useNavigate();
    const { logout, userDetails, isLoading, initialCheckComplete } = useAuth();

    const displayName = userDetails ? getUserDisplayName(userDetails) : '';
    const avatarUrl = userDetails?.profile?.avatarUrl || '/avatar-blue.svg';
    const showLoadingState = isLoading || !initialCheckComplete;

    const signOut = async () => {
        await logout();
        onNavigate?.();
        navigate('/');
    };

    if (orientation === 'vertical') {
        const item = (to: string, label: string, icon?: React.ReactNode) => (
            <Button component={Link} to={to} variant="subtle" color="dark" fw={500} justify="flex-start" fullWidth leftSection={icon} onClick={onNavigate}>
                {label}
            </Button>
        );
        return (
            <Stack gap="xs">
                <Group gap="sm" px="xs" pb="xs" wrap="nowrap">
                    {showLoadingState ? <Skeleton height={40} circle /> : <Avatar src={avatarUrl} alt="" radius="xl" size={40} />}
                    {showLoadingState ? <Skeleton height={16} width={120} /> : <Text fw={600}>{displayName || 'Your account'}</Text>}
                </Group>
                <Divider />
                {item('/discover', 'Discover')}
                {item('/my-projects', 'My projects', <IconLayoutDashboard size={20} />)}
                {item('/my-applications', 'My applications', <IconInbox size={20} />)}
                {item('/profile', 'My profile', <IconUser size={20} />)}
                <Divider />
                <Button variant="subtle" color="red.8" fw={500} justify="flex-start" fullWidth leftSection={<IconLogout size={20} />} onClick={signOut}>
                    Sign out
                </Button>
            </Stack>
        );
    }

    return (
        <Group h="100%" justify="flex-end" gap="sm" wrap="nowrap">
            <Button component={Link} to="/discover" variant="subtle" color="dark" fw={500}>Discover</Button>
            <Button component={Link} to="/my-projects" variant="subtle" color="dark" fw={500}>My projects</Button>
            <Button component={Link} to="/my-applications" variant="subtle" color="dark" fw={500}>Applications</Button>
            <Menu position="bottom-end" withinPortal width={240} radius="md">
                <Menu.Target>
                    {showLoadingState ? (
                        <Skeleton height={40} circle />
                    ) : (
                        <UnstyledButton aria-label="Account menu" style={{ borderRadius: '50%' }}>
                            <Avatar src={avatarUrl} alt="" radius="xl" size={40} />
                        </UnstyledButton>
                    )}
                </Menu.Target>
                <Menu.Dropdown>
                    <Menu.Label>{displayName || 'Your account'}</Menu.Label>
                    <Menu.Item component={Link} to="/profile" leftSection={<IconUser size={18} />}>My profile</Menu.Item>
                    <Menu.Item component={Link} to="/my-projects" leftSection={<IconLayoutDashboard size={18} />}>My projects</Menu.Item>
                    <Menu.Item component={Link} to="/my-applications" leftSection={<IconInbox size={18} />}>My applications</Menu.Item>
                    <Menu.Divider />
                    <Menu.Item color="red.8" leftSection={<IconLogout size={18} />} onClick={signOut}>Sign out</Menu.Item>
                </Menu.Dropdown>
            </Menu>
        </Group>
    );
}
