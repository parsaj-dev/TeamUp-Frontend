import { Button, Group, Stack, Text, Title } from '@mantine/core';
import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle';

export default function NotFoundPage() {
    useDocumentTitle('Page not found');
    return (
        <Stack align="center" gap="md" py={80} ta="center">
            <Text c="mainBlue.8" fw={700} fz="sm" tt="uppercase">404</Text>
            <Title order={1} fz="h2">We couldn't find that page</Title>
            <Text c="gray.7" maw={420}>The link may be out of date, or the page may have moved.</Text>
            <Group>
                <Button component={Link} to="/">Go to home</Button>
                <Button component={Link} to="/discover" variant="default">Browse projects</Button>
            </Group>
        </Stack>
    );
}
