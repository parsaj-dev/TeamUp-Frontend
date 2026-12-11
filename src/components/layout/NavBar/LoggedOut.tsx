import { Button, Group, Stack, Tooltip } from "@mantine/core";
import { Link } from "react-router-dom";
import { useDemoLogin } from "../../../hooks/useDemoLogin";

interface LoggedOutProps {
    // "vertical" stacks the actions full width for the mobile drawer.
    orientation?: 'horizontal' | 'vertical';
    onNavigate?: () => void;
}

export function LoggedOut({ orientation = 'horizontal', onNavigate }: LoggedOutProps) {
    const demo = useDemoLogin();
    const vertical = orientation === 'vertical';

    const startDemo = async () => {
        await demo.start();
        onNavigate?.();
    };

    const link = (to: string, label: string, variant: 'subtle' | 'default' = 'subtle') => (
        <Button component={Link} to={to} variant={variant} color={variant === 'subtle' ? 'dark' : undefined} fw={500}
                justify={vertical ? 'flex-start' : 'center'} fullWidth={vertical} onClick={onNavigate}>
            {label}
        </Button>
    );

    const Wrapper = vertical ? Stack : Group;
    return (
        <Wrapper gap={vertical ? 'xs' : 'sm'} {...(vertical ? {} : { h: '100%', justify: 'flex-end', wrap: 'nowrap' as const })}>
            {link('/discover', 'Discover')}
            {link('/AboutUs', 'About')}
            {link('/LogIn', 'Sign in')}
            <Tooltip label={demo.error} opened={!!demo.error} color="red.8" multiline w={240} position={vertical ? 'bottom' : 'bottom-end'}>
                <Button onClick={startDemo} loading={demo.isLoading} fullWidth={vertical} fw={600}>Try the demo</Button>
            </Tooltip>
        </Wrapper>
    );
}
