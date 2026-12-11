import { Container, Text, Title } from '@mantine/core';
import { CreateProjectForm } from './components/CreateProjectForm';

export default function CreateProjectPage() {
    return (
        <Container size="sm" py="xl">
            <Title order={1} fz="h2">Create a project</Title>
            <Text c="gray.7" mt={4} mb="xl">Describe what you are building and who you need. You can edit milestones and members later.</Text>
            <CreateProjectForm />
        </Container>
    );
}
