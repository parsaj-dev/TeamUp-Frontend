import {
    Box,
    Container,
    Title,
    useMantineTheme,
} from '@mantine/core';
import FullBleed from '@components/shared/FullBleed/FullBleed';
import { CreateProjectForm } from './components/CreateProjectForm';

/**
 * The main page component for creating a new project.
 * Sets up the page layout with FullBleed and renders the CreateProjectForm.
 */
export default function CreateProjectPage() {
    const theme = useMantineTheme();

    return (
        <FullBleed
            gutter
        >
            <Box py="clamp(12px, 3vw, 32px)"> {/* Outer padding for the content area */}
                {/* Container for the main form content */}
                <Container
                    py="xl"
                    px="clamp(16px, 4vw, 32px)"
                    bg="var(--tu-surface)"
                    style={{
                        borderRadius: theme.radius.md, // Rounded corners
                        boxShadow: theme.shadows.xxl, // Strong shadow for depth
                    }}>
                    {/* Page Title */}
                    <Title order={1} c="black" mb="xl">
                        Create New Project
                    </Title>

                    {/* Render the extracted form component */}
                    <CreateProjectForm />

                </Container>
            </Box>
        </FullBleed>
    );
}
