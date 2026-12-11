import { Button, Group, Stack } from "@mantine/core";
import { useNavigate } from "react-router-dom";

interface LoggedOutProps {
    // "vertical" stacks the actions full width for the mobile drawer.
    orientation?: 'horizontal' | 'vertical';
    onNavigate?: () => void;
}

export function LoggedOut({ orientation = 'horizontal', onNavigate }: LoggedOutProps) {
    const navigate = useNavigate();

    // Wrap navigation so the drawer can close itself after a tap.
    const go = (path: string) => {
        navigate(path);
        onNavigate?.();
    };

    if (orientation === 'vertical') {
        return (
            <Stack gap="xs">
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
                        onClick={() => go("/AboutUs")}>About</Button>
                <Button
                        variant="subtle"
                        color="mainBlue.9"
                        fullWidth
                        onClick={() => go("/LogIn")}>Sign In</Button>
                <Button
                        variant="filled"
                        fullWidth
                        onClick={() => go("/SignUp")}>Sign Up</Button>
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
                    onClick={() => navigate("/AboutUs")}>About</Button>
            <Button
                    variant="subtle"
                    color="mainBlue.9"
                    size="sm"
                    onClick={() => navigate("/LogIn")}>Sign In</Button>
            <Button
                    variant="filled"
                    size="sm"
                    onClick={() => navigate("/SignUp")}>Sign Up</Button>
        </Group>
    );
}
