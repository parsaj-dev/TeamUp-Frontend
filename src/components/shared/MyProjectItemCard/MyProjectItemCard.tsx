import { Avatar, Badge, Card, Group, Stack, Text, Title, Tooltip } from '@mantine/core';
import { Link } from 'react-router-dom';
import { getUserDisplayName } from '@utils/userDisplay';
import type { ProjectMemberDto } from '../../../types/api';

export interface MyProjectItemCardProps {
    id: string;
    title: string;
    /** Already formatted creation date. */
    date: string;
    category: string;
    isOngoing: boolean;
    members: ProjectMemberDto[];
    /** Shown as a badge when known, e.g. "Owner". */
    role?: string;
}

/** A project the signed-in user owns or belongs to. Links to the management page. */
export function MyProjectItemCard({ id, title, date, category, isOngoing, members, role }: MyProjectItemCardProps) {
    const shown = members.slice(0, 4);
    return (
        <Card withBorder radius="md" padding="md" component={Link} to={`/my-project-details/${id}`} style={{ color: 'inherit', textDecoration: 'none' }} data-testid="my-project-card">
            <Stack gap="sm">
                <Group justify="space-between" wrap="nowrap" align="flex-start">
                    <Title order={3} fz="h4" lineClamp={2}>{title}</Title>
                    {role && <Badge variant="light" color="gray" c="gray.8" tt="none" fw={500}>{role}</Badge>}
                </Group>
                <Text fz="sm" c="gray.7">{date} - {category}{isOngoing ? ' - ongoing' : ''}</Text>
                <Group gap={0}>
                    <Avatar.Group>
                        {shown.map((m) => (
                            <Tooltip key={m.userId} label={getUserDisplayName(m.user)}>
                                <Avatar src={m.user.avatarUrl || undefined} alt={getUserDisplayName(m.user)} size="sm" radius="xl" />
                            </Tooltip>
                        ))}
                        {members.length > shown.length && <Avatar size="sm" radius="xl">+{members.length - shown.length}</Avatar>}
                    </Avatar.Group>
                    <Text fz="sm" c="gray.7" ml="xs">{members.length} {members.length === 1 ? 'member' : 'members'}</Text>
                </Group>
            </Stack>
        </Card>
    );
}
