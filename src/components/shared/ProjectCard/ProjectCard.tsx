import { useState } from 'react';
import { Card, Text, Title, Group, Badge, Stack, Button, Box } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { IconUsers, IconMessageCircleQuestion, IconSparkles, IconCoffee, IconBulb } from '@tabler/icons-react'; // Added icons
import { useNavigate } from 'react-router-dom';
import classes from './ProjectCard.module.css';

// props interface for type safety
export interface ProjectCardProps {
    id?: string;
    title?: string;
    description?: string;
    skills: string[];
    tags: string[];
    numOfMembers?: string;
    // Removed showFeedbackBadge, added mentorRequest
    mentorRequest?: string; // e.g., 'looking', 'open', 'one-time'
    // Added recommendationReasons
    recommendationReasons?: string[];
}

/**
 * ProjectCard Component (Flippable) - Updated
 *
 * Displays project information on the front (title, skills, tags, members, specific mentor badge).
 * Displays AI recommendation reasons if provided.
 * Flips on hover to show description and an Apply button on the back.
 */
export function ProjectCard({
                                id,
                                title = 'Project Title',
                                description = 'No description available.',
                                skills = [],
                                tags = [],
                                numOfMembers = 'N/A',
                                mentorRequest, // Use mentorRequest directly
                                recommendationReasons = [], // Default to empty array
                                ...otherProps
                            }: ProjectCardProps) {
    const navigate = useNavigate();

    // No hover on touch devices, so we flip on tap instead of relying on :hover.
    const isTouch = useMediaQuery('(hover: none)');
    const [flipped, setFlipped] = useState(false);

    const handleCardClick = () => {
        if (isTouch) {
            setFlipped((prev) => !prev);
        }
    };

    const openProject = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (id) navigate(`/project/${id}`);
    };

    // --- Mentor Badge Logic ---
    const MENTOR_BADGES: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
        looking: { label: 'Looking for Mentor', color: 'mainOrange', icon: <IconBulb size={16} /> },
        open: { label: 'Open to Feedback', color: 'mainBlue', icon: <IconMessageCircleQuestion size={16} /> },
        'one-time': { label: 'One-time Chat', color: 'mainPurple', icon: <IconCoffee size={16} /> },
    };
    const renderMentorBadge = () => {
        const badge = mentorRequest ? MENTOR_BADGES[mentorRequest] : undefined;
        if (!badge) return null;
        return (
            <Badge variant="outline" color={`${badge.color}.7`} c="black" bg="var(--mantine-color-white)" leftSection={badge.icon}>
                {badge.label}
            </Badge>
        );
    };
    // --- End Mentor Badge Logic ---

    return (
        <Box
            className={`${classes.cardContainer} ${isTouch && flipped ? classes.flipped : ''}`}
            onClick={handleCardClick}
            {...otherProps}
        >
            <Box className={classes.cardInner}>
                {/* --- Front Face --- */}
                <Box className={`${classes.cardFace} ${classes.cardFront}`}>
                    <Card
                        padding="lg"
                        h="100%"
                        style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', backgroundColor: 'transparent', border: 'none', boxShadow: 'none' }}>
                        {/* Top content stack */}
                        <Stack gap="md">
                            <Group gap="xs">
                                <IconUsers size={16} color="grey" />
                                <Text c="dimmed" size="sm">{numOfMembers}</Text>
                            </Group>
                            <Title order={2} c="mainBlue.7" className={classes.cardTitle}> {title} </Title>
                            <Group gap="xs" wrap="nowrap">
                                <Text fw={600} size="sm">Primary Skills:</Text>
                                <Group gap={4} style={{ overflow: 'hidden', whiteSpace: 'nowrap' }}>
                                    {skills?.slice(0, 3).map((skill, index) => ( <Text key={skill} size="sm" fw={600}> {skill}{index < (skills.length - 1) && index < 2 ? ',' : ''} </Text> ))}
                                    {skills?.length > 3 && <Text size="sm" fw={600}>...</Text>}
                                </Group>
                            </Group>
                            <Group gap="xs" wrap="nowrap">
                                <Group gap={4} style={{ overflow: 'hidden', whiteSpace: 'nowrap' }}>
                                    {tags?.slice(0, 4).map((tag) => ( <Text key={tag} size="sm"> #{tag} </Text> ))}
                                    {tags?.length > 4 && <Text size="sm">...</Text>}
                                </Group>
                            </Group>
                        </Stack>

                        {/* Bottom content group (Badges) */}
                        <Group justify="flex-start" align="center" mt="md" gap="sm">
                            {/* Render specific mentor badge */}
                            {renderMentorBadge()}

                            {/* Render Recommendation Reasons Badges */}
                            {recommendationReasons.length > 0 && (
                                <Group gap={4}>
                                    <IconSparkles size={16} color="orange" />
                                    {recommendationReasons.map((reason, index) => (
                                        <Badge key={index} variant="light" color="orange"> {reason} </Badge>
                                    ))}
                                </Group>
                            )}
                        </Group>
                    </Card>
                </Box>

                {/* --- Back Face --- */}
                <Box className={`${classes.cardFace} ${classes.cardBack}`}>
                    <Stack gap="sm" style={{ height: '100%' }}>
                        <Title order={2} c="mainBlue.9" className={classes.cardTitle}> {title} </Title>
                        <Title order={4} c="mainBlue.9">Description</Title>
                        <Box className={classes.descriptionText} tabIndex={0}>
                            <Text> {description} </Text>
                        </Box>
                        <Group justify="flex-end" mt="auto">
                            <Button variant="filled" onClick={openProject} disabled={!id}> Open </Button>
                        </Group>
                    </Stack>
                </Box>
            </Box>
        </Box>
    );
}