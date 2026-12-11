import { Paper, Group, Stack, Text, Title, Badge, Avatar, ActionIcon, useMantineTheme } from '@mantine/core';
import { IconPalette, IconChevronRight, IconPhoto } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { getUserDisplayName } from '@utils/userDisplay';
import { ProjectMemberDto } from '../../../types/api';

export interface MyProjectItemCardProps {
    id: string;
    title: string;
    date: string; // Formatted date string
    category: string;
    isOngoing: boolean;
    members: ProjectMemberDto[]; // Use the DTO for members
}

export function MyProjectItemCard({ id, title, date, category, isOngoing, members }: MyProjectItemCardProps) {
    const theme = useMantineTheme();
    const navigate = useNavigate();

    const handleNavigate = () => {
        navigate(`/my-project-details/${id}`);
    };

    // Determine category icon (can be expanded later)
    const CategoryIcon = IconPalette; // Placeholder

    return (
        <Paper
            onClick={handleNavigate}
            shadow="md"
            p="md"
            pt="xl"
            style={{
                position: 'relative', // Needed for absolute positioning of the badge
                width: '100%', // Allow card to take available width in grid
                cursor: 'pointer',
                textAlign: 'left', // Ensure text aligns left by default for button
                overflow: 'hidden', // Hide potential badge overflow before positioning
            }}>
            {/* Ongoing Badge - Absolutely Positioned */}
            {isOngoing && (
                <Badge
                    color="red.1"
                    c="black"
                    variant="filled"
                    style={{
                        position: 'absolute',
                        top: theme.spacing.sm, // Adjust spacing from top
                        right: theme.spacing.sm, // Adjust spacing from right
                        zIndex: 1, // Ensure badge is above other content if needed
                        textTransform: 'none',
                    }}>
                    Ongoing
                </Badge>
            )}

            {/* Main Content Stack */}
            <Stack justify="space-between" style={{ height: '100%' }}> {/* Make stack fill height */}

                {/* Top Section: Icon, Title, Date/Category */}
                <Group wrap="nowrap" align="flex-start"> {/* Align items to the start */}
                    {/* Icon Container */}
                    <Paper
                        withBorder
                        p={4}
                        shadow="sm"
                        style={{ flexShrink: 0 }}>
                        {/* Center Icon within Paper */}
                        <Stack justify="center" align="center" h={48} w={48}>
                            <CategoryIcon size={40} color={theme.colors.mainBlue[6]} stroke={1.5} />
                        </Stack>
                    </Paper>

                    {/* Title and Date/Category Stack */}
                    <Stack gap={4} style={{ overflow: 'hidden' }} pt="xs"> {/* Prevent text overflow issues */}
                        <Title order={4} lineClamp={1}>{title}</Title>
                        <Text size="xs" c="dimmed" lineClamp={1}>{date} • {category}</Text>
                    </Stack>
                </Group>

                {/* Bottom Section: Avatars and Chevron (Pushed to the right) */}
                <Group justify="flex-end" wrap="nowrap"> {/* Justify content to the end */}
                    {/* Member Avatars */}
                    <Group gap={-8} style={{ marginRight: '0px' }}>
                        {members?.slice(0, 4).map((member, index) => (
                            <Avatar
                                key={member.userId}
                                src={"/avatar-blue.svg"}
                                alt={getUserDisplayName(member.user)}
                                size={32}
                                color={'var(--mantine-color-gray-3)'}
                                style={{ marginLeft: index > 0 ? '-10px' : undefined, border: `1px solid ${'var(--tu-surface)'}` }}
                                title={getUserDisplayName(member.user)}>
                                {/* Placeholder icon if no image */}
                                <IconPhoto size="0.8rem" color={'var(--mantine-color-gray-6)'} />
                            </Avatar>
                        ))}
                        {(members?.length ?? 0) > 4 && (
                            <Avatar alt="" size={32} color={'var(--mantine-color-gray-2)'} style={{ marginLeft: '-10px', border: `1px solid ${'var(--tu-surface)'}` }}>
                                <Text size="xs" c="dimmed">+{ (members?.length ?? 0) - 4}</Text>
                            </Avatar>
                        )}
                    </Group>
                    {/* Chevron Icon */}
                    <ActionIcon variant="transparent" color="gray.7" size="lg" aria-label="Open project">
                        <IconChevronRight size={20} />
                    </ActionIcon>
                </Group>

            </Stack>
        </Paper>
    );
}