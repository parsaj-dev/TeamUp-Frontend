import { useCallback, useEffect, useState } from 'react';
import { Anchor, Box, Button, Container, Flex, Group, Image, Paper, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import { Link, useNavigate } from 'react-router-dom';
import {
    IconArrowRight, IconBriefcase, IconCode, IconDeviceTv, IconFlask, IconPalette, IconUsers,
    IconChecklist, IconSend, IconUserSearch,
} from '@tabler/icons-react';
import dayjs from 'dayjs';
import { apiClient, getErrorMessage } from '@utils/apiClient';
import { useAuth } from '@contexts/AuthContext';
import { useDemoLogin } from '../../../hooks/useDemoLogin';
import GradientBackground from '@components/shared/GradientBackground/GradientBackground';
import { ApiErrorState } from '@components/shared/ApiErrorState/ApiErrorState';
import { ProjectGrid, ProjectGridSkeleton, toCardProps } from '@components/shared/ProjectGrid/ProjectGrid';
import { MyProjectItemCard } from '@components/shared/MyProjectItemCard/MyProjectItemCard';
import type { ProjectDto, RecommendedProjectDto } from '../../../types/api';
import classes from './LandingPage.module.css';

const CATEGORIES = [
    { label: 'Design', icon: IconPalette },
    { label: 'Development', icon: IconCode },
    { label: 'Business', icon: IconBriefcase },
    { label: 'Community', icon: IconUsers },
    { label: 'Content & Media', icon: IconDeviceTv },
    { label: 'Science', icon: IconFlask },
];

const STEPS = [
    { icon: IconUserSearch, title: 'Find a project', text: 'Filter open projects by the skills you have and the kind of help the team wants.' },
    { icon: IconSend, title: 'Apply or recruit', text: 'Send an application to join a project, or post your own and review who applies.' },
    { icon: IconChecklist, title: 'Run the work', text: 'Project owners track milestones and tasks and manage members from one page.' },
];

export default function LandingPage() {
    const navigate = useNavigate();
    const { isAuthenticated, initialCheckComplete, userDetails } = useAuth();
    const demo = useDemoLogin();

    const [latest, setLatest] = useState<ProjectDto[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [recommended, setRecommended] = useState<RecommendedProjectDto[]>([]);
    const [myProjects, setMyProjects] = useState<ProjectDto[]>([]);
    const [attempt, setAttempt] = useState(0);

    const loadLatest = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const res = await apiClient<{ projects: ProjectDto[] }>('/projects?take=6&skip=0');
            setLatest(res.projects);
        } catch (e) {
            setError(getErrorMessage(e, 'Projects could not be loaded.'));
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => { loadLatest(); }, [loadLatest, attempt]);

    // Personal sections. Failures here stay quiet: the main section already reports a down server.
    useEffect(() => {
        if (!initialCheckComplete || !isAuthenticated) { setRecommended([]); setMyProjects([]); return; }
        let cancelled = false;
        apiClient<RecommendedProjectDto[]>('/recommendations/projects').then((r) => { if (!cancelled) setRecommended(r); }).catch(() => undefined);
        apiClient<ProjectDto[]>('/projects/me').then((r) => { if (!cancelled) setMyProjects(r); }).catch(() => undefined);
        return () => { cancelled = true; };
    }, [isAuthenticated, initialCheckComplete, attempt]);

    const showRecommended = isAuthenticated && recommended.length > 0;
    const cards = showRecommended
        ? recommended.slice(0, 6).map((r) => toCardProps(r.project, r.reasons))
        : latest.map((p) => toCardProps(p));

    return (
        <Stack gap={0}>
            <GradientBackground gradient="linear-gradient(180deg, rgba(55, 197, 231, 0.18) 0%, rgba(255, 255, 255, 1) 100%)">
                <Box py="clamp(32px, 6vw, 72px)" px="var(--page-gutter)">
                    <Flex
                        justify="center"
                        align="center"
                        direction={{ base: 'column', md: 'row' }}
                        gap={{ base: 'xl', md: 80 }}
                    >
                        <Stack align="flex-start" gap="md" maw={560}>
                            <Title order={1} fw={700} lh={1.15} className={classes.heroTitle}>
                                Find a project. Find your team.
                            </Title>
                            <Text size="lg" lh={1.5} c="gray.8">
                                TeamUp is where students post capstone and side projects, and where classmates with the
                                right skills find them. Browse open projects, apply to the ones you like, or post your
                                own and review applicants.
                            </Text>
                            <Group mt="sm" gap="sm" w="100%">
                                {isAuthenticated ? (
                                    <>
                                        <Button size="lg" className={classes.heroButton} onClick={() => navigate('/discover')}>Browse projects</Button>
                                        <Button size="lg" variant="default" className={classes.heroButton} onClick={() => navigate('/create-project')}>Post a project</Button>
                                    </>
                                ) : (
                                    <>
                                        <Button size="lg" className={classes.heroButton} onClick={demo.start} loading={demo.isLoading}>Try the demo</Button>
                                        <Button size="lg" variant="default" className={classes.heroButton} onClick={() => navigate('/discover')}>Browse projects</Button>
                                    </>
                                )}
                            </Group>
                            {!isAuthenticated && (
                                <Text fz="sm" c="gray.7">
                                    The demo signs you in to a shared account with sample projects. No sign-up needed.{' '}
                                    <Anchor component={Link} to="/SignUp" fz="sm">Create an account</Anchor>
                                </Text>
                            )}
                            {demo.error && <Text fz="sm" c="red.8" role="alert">{demo.error}</Text>}
                        </Stack>
                        <Image
                            src="/landing-hero.webp"
                            alt=""
                            width={760}
                            height={750}
                            fetchPriority="high"
                            className={classes.heroImage}
                        />
                    </Flex>
                </Box>
            </GradientBackground>

            <Container size="lg" w="100%" px={0} py="xl">
                <Stack gap={56}>
                    <Stack gap="md" component="section" aria-labelledby="latest-heading">
                        <Group justify="space-between" align="baseline">
                            <Title order={2} id="latest-heading" className={classes.sectionTitle}>
                                {showRecommended ? 'Recommended for you' : 'Latest projects'}
                            </Title>
                            <Anchor component={Link} to="/discover" fz="sm" fw={500}>
                                Browse all <IconArrowRight size={14} style={{ verticalAlign: 'middle' }} aria-hidden />
                            </Anchor>
                        </Group>
                        {isLoading && <ProjectGridSkeleton count={3} />}
                        {!isLoading && error && <ApiErrorState message={error} onRetry={() => setAttempt((n) => n + 1)} />}
                        {!isLoading && !error && cards.length === 0 && <Text c="gray.7">No projects have been posted yet.</Text>}
                        {!isLoading && !error && cards.length > 0 && <ProjectGrid projects={cards} />}
                    </Stack>

                    <Stack gap="md" component="section" aria-labelledby="categories-heading">
                        <Title order={2} id="categories-heading" className={classes.sectionTitle}>Browse by category</Title>
                        <SimpleGrid cols={{ base: 2, sm: 3, md: 6 }} spacing="sm">
                            {CATEGORIES.map(({ label, icon: Icon }) => (
                                <Paper
                                    key={label}
                                    component={Link}
                                    to={`/discover?tag=${encodeURIComponent(label)}`}
                                    withBorder
                                    p="md"
                                    className={classes.categoryPaper}
                                >
                                    <Stack align="center" gap="xs">
                                        <Icon size={32} stroke={1.5} color="var(--mantine-color-mainBlue-8)" aria-hidden />
                                        <Text fw={500} ta="center" fz="sm">{label}</Text>
                                    </Stack>
                                </Paper>
                            ))}
                        </SimpleGrid>
                    </Stack>

                    {isAuthenticated && myProjects.length > 0 && (
                        <Stack gap="md" component="section" aria-labelledby="mine-heading">
                            <Group justify="space-between" align="baseline">
                                <Title order={2} id="mine-heading" className={classes.sectionTitle}>Your projects</Title>
                                <Anchor component={Link} to="/my-projects" fz="sm" fw={500}>
                                    See all <IconArrowRight size={14} style={{ verticalAlign: 'middle' }} aria-hidden />
                                </Anchor>
                            </Group>
                            <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
                                {myProjects.slice(0, 2).map((project) => (
                                    <MyProjectItemCard
                                        key={project.id}
                                        id={project.id}
                                        title={project.title}
                                        date={dayjs(project.createdAt).format('D MMM YYYY')}
                                        category={project.tags?.[0] || project.projectType || 'General'}
                                        isOngoing={!project.endDate}
                                        members={project.members || []}
                                        role={userDetails && project.owner?.id === userDetails.id ? 'Owner' : 'Member'}
                                    />
                                ))}
                            </SimpleGrid>
                        </Stack>
                    )}

                    <Stack gap="md" component="section" aria-labelledby="how-heading">
                        <Title order={2} id="how-heading" className={classes.sectionTitle}>How it works</Title>
                        <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="lg">
                            {STEPS.map(({ icon: Icon, title, text }) => (
                                <Stack key={title} gap={6}>
                                    <Icon size={28} stroke={1.5} color="var(--mantine-color-mainBlue-8)" aria-hidden />
                                    <Text fw={600}>{title}</Text>
                                    <Text c="gray.8" fz="sm" lh={1.55}>{text}</Text>
                                </Stack>
                            ))}
                        </SimpleGrid>
                    </Stack>
                </Stack>
            </Container>
        </Stack>
    );
}
