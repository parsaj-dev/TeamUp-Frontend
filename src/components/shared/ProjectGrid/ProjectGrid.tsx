import { SimpleGrid, Skeleton } from '@mantine/core';
import { ProjectCard, type ProjectCardProps } from '@components/shared/ProjectCard/ProjectCard';
import type { ProjectDto } from '../../../types/api';

export function toCardProps(project: ProjectDto, reasons?: string[]): ProjectCardProps {
    return {
        id: project.id,
        title: project.title,
        description: project.description,
        skills: project.requiredSkills ?? [],
        tags: project.tags ?? [],
        numOfMembers: project.numOfMembers,
        mentorRequest: project.mentorRequest,
        recommendationReasons: reasons,
    };
}

const COLS = { base: 1, sm: 2, lg: 3 };

export function ProjectGrid({ projects }: { projects: ProjectCardProps[] }) {
    return (
        <SimpleGrid cols={COLS} spacing="md" verticalSpacing="md" component="ul" p={0} m={0} style={{ listStyle: 'none' }}>
            {projects.map((p) => (
                <li key={p.id}><ProjectCard {...p} /></li>
            ))}
        </SimpleGrid>
    );
}

export function ProjectGridSkeleton({ count = 6 }: { count?: number }) {
    return (
        <SimpleGrid cols={COLS} spacing="md" aria-busy="true" aria-label="Loading projects">
            {Array.from({ length: count }, (_, i) => <Skeleton key={i} height={190} radius="md" />)}
        </SimpleGrid>
    );
}
