import { Badge, Card, Group, Stack, Text, Title } from '@mantine/core';
import { IconBulb, IconCoffee, IconMessageCircleQuestion, IconUsers } from '@tabler/icons-react';
import { Link } from 'react-router-dom';
import classes from './ProjectCard.module.css';

export interface ProjectCardProps {
    id?: string;
    title?: string;
    description?: string;
    skills: string[];
    tags: string[];
    numOfMembers?: string;
    /** 'looking' | 'open' | 'one-time' | 'none' */
    mentorRequest?: string;
    /** Why this project was recommended, from the recommendations endpoint. */
    recommendationReasons?: string[];
}

const MENTOR_LABELS: Record<string, { label: string; icon: React.ReactNode }> = {
    looking: { label: 'Looking for a mentor', icon: <IconBulb size={14} aria-hidden /> },
    open: { label: 'Open to feedback', icon: <IconMessageCircleQuestion size={14} aria-hidden /> },
    'one-time': { label: 'One-time chat', icon: <IconCoffee size={14} aria-hidden /> },
};

/** A project summary. The whole card is one link to the project page. */
export function ProjectCard({
    id,
    title = 'Untitled project',
    description,
    skills = [],
    tags = [],
    numOfMembers,
    mentorRequest,
    recommendationReasons = [],
}: ProjectCardProps) {
    const mentor = mentorRequest ? MENTOR_LABELS[mentorRequest] : undefined;
    const shownSkills = skills.slice(0, 4);
    const hiddenSkills = skills.length - shownSkills.length;

    return (
        <Card
            withBorder
            radius="md"
            padding="lg"
            className={classes.card}
            data-testid="project-card"
            component={Link}
            to={id ? `/project/${id}` : '#'}
        >
            <Stack gap="sm" h="100%">
                <Group justify="space-between" wrap="nowrap" gap="xs">
                    {numOfMembers ? (
                        <Group gap={6} wrap="nowrap">
                            <IconUsers size={16} aria-hidden color="var(--mantine-color-gray-7)" />
                            <Text c="gray.7" fz="sm">{numOfMembers} people</Text>
                        </Group>
                    ) : <span />}
                    {mentor && (
                        <Badge variant="light" color="gray" c="gray.8" tt="none" fw={500} leftSection={mentor.icon}>
                            {mentor.label}
                        </Badge>
                    )}
                </Group>

                <Title order={3} fz="h4" c="mainBlue.8" lineClamp={2} className={classes.title}>{title}</Title>

                {description && <Text fz="sm" c="gray.8" lineClamp={3}>{description}</Text>}

                {shownSkills.length > 0 && (
                    <Group gap={6} mt="auto">
                        {shownSkills.map((skill) => (
                            <Badge key={skill} variant="default" tt="none" fw={500}>{skill}</Badge>
                        ))}
                        {hiddenSkills > 0 && <Text fz="xs" c="gray.7">+{hiddenSkills} more</Text>}
                    </Group>
                )}

                {tags.length > 0 && (
                    <Text fz="xs" c="gray.7" lineClamp={1}>{tags.map((t) => `#${t}`).join('  ')}</Text>
                )}

                {recommendationReasons.length > 0 && (
                    <Text fz="xs" c="mainBlue.8" fw={500}>Why: {recommendationReasons.join(', ')}</Text>
                )}
            </Stack>
        </Card>
    );
}

export default ProjectCard;
