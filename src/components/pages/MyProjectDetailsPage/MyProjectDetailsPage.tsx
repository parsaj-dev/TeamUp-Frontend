import { useState, useEffect, useCallback } from 'react';
import {
    Container, Stack, Title, Text, Group, Avatar, SimpleGrid, Grid, Alert, Anchor, Badge, Checkbox, Skeleton,
    ActionIcon, Modal, Button, TextInput, Textarea, Select, Paper, UnstyledButton, Loader,
} from '@mantine/core';
import { DateInput } from '@mantine/dates';
import { IconTrash, IconPlus, IconUserPlus, IconPencil } from '@tabler/icons-react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '@contexts/AuthContext';
import { apiClient, getErrorMessage } from '@utils/apiClient';
import { getUserDisplayName } from '@utils/userDisplay';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle';
import { ApiErrorState } from '@components/shared/ApiErrorState/ApiErrorState';
import type {
    ProjectDto, ProjectMemberDto, TaskDto, SimpleUserDto, MilestoneDto,
    CreateTaskDto, AssignTaskDto, UpdateTaskDto, InviteUserDto, ApplicationDto, UpdateMilestoneDto,
} from '../../../types/api';
import dayjs from 'dayjs';
import { useDisclosure, useDebouncedValue } from '@mantine/hooks';

export default function MyProjectDetailsPage() {
    const { projectId } = useParams<{ projectId: string }>();
    const { userDetails, initialCheckComplete } = useAuth();
    useDocumentTitle('Manage project');

    // --- State ---
    const [projectData, setProjectData] = useState<ProjectDto | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [activeMilestoneId, setActiveMilestoneId] = useState<string | null>(null);

    // Add Milestone Modal State
    const [addMilestoneModalOpened, { open: openAddMilestoneModal, close: closeAddMilestoneModal }] = useDisclosure(false);
    const [newMilestoneData, setNewMilestoneData] = useState<{ title: string; date: Date | null }>({ title: '', date: null });
    const [isAddingMilestone, setIsAddingMilestone] = useState(false);
    const [addMilestoneError, setAddMilestoneError] = useState<string | null>(null);

    // Action Processing States
    const [isProcessingMember, setIsProcessingMember] = useState<string | null>(null);
    const [isProcessingTask, setIsProcessingTask] = useState<string | null>(null);
    const [isProcessingMilestone, setIsProcessingMilestone] = useState<string | null>(null); // Added

    // Modals State
    const [inviteModalOpened, { open: openInviteModal, close: closeInviteModal }] = useDisclosure(false);
    const [addTaskModalOpened, { open: openAddTaskModal, close: closeAddTaskModal }] = useDisclosure(false);
    const [assignTaskModalOpened, { open: openAssignTaskModal, close: closeAssignTaskModal }] = useDisclosure(false);
    const [editMilestoneModalOpened, { open: openEditMilestoneModal, close: closeEditMilestoneModal }] = useDisclosure(false); // Added

    // Invite Modal State
    const [inviteSearchQuery, setInviteSearchQuery] = useState('');
    const [debouncedInviteSearchQuery] = useDebouncedValue(inviteSearchQuery, 300);
    const [inviteSearchResults, setInviteSearchResults] = useState<SimpleUserDto[]>([]);
    const [inviteUserId, setInviteUserId] = useState<string | null>(null);
    const [isSearchingUsers, setIsSearchingUsers] = useState(false);
    const [isInvitingUser, setIsInvitingUser] = useState(false);
    const [inviteError, setInviteError] = useState<string | null>(null);

    // Add Task Modal State
    const [newTaskName, setNewTaskName] = useState('');
    const [newTaskDescription, setNewTaskDescription] = useState('');
    const [isAddingTask, setIsAddingTask] = useState(false);
    const [addTaskError, setAddTaskError] = useState<string | null>(null);

    // Assign Task Modal State
    const [assigningTaskId, setAssigningTaskId] = useState<string | null>(null);
    const [assignTaskUserId, setAssignTaskUserId] = useState<string | null>(null);
    const [assignTaskError, setAssignTaskError] = useState<string | null>(null);
    const [isAssigningTask, setIsAssigningTask] = useState(false);

    // Edit Milestone Modal State - Added
    const [editingMilestone, setEditingMilestone] = useState<MilestoneDto | null>(null);
    const [editMilestoneData, setEditMilestoneData] = useState<{ title: string; date: Date | null }>({ title: '', date: null });
    const [isSavingMilestone, setIsSavingMilestone] = useState(false);
    const [editMilestoneError, setEditMilestoneError] = useState<string | null>(null);


    // --- Computed Values ---
    const isOwner = !!userDetails && !!projectData && userDetails.id === projectData.owner.id;
    const activeMilestone = projectData?.milestones?.find(m => m.id === activeMilestoneId);
    const memberOptions = [
        { value: '', label: 'Unassigned' },
        ...(projectData?.members.map(member => ({
            value: member.userId,
            label: getUserDisplayName(member.user)
        })) || [])
    ];

    // --- Data Fetching ---
    const fetchProjectDetails = useCallback(async (showLoader = true) => {
        if (!projectId) {
            setError("Project ID is missing.");
            setIsLoading(false);
            return;
        }
        if (showLoader) setIsLoading(true);
        setError(null); // Clear previous errors on fetch
        try {
            const data = await apiClient<ProjectDto>(`/projects/${projectId}`);
            // Sort milestones by date before setting state
            data.milestones?.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
            setProjectData(data);

            // If activeMilestoneId is no longer valid (e.g., deleted), reset it
            const currentActiveExists = data.milestones?.some(m => m.id === activeMilestoneId);
            const newActiveMilestoneId = currentActiveExists ? activeMilestoneId : (data.milestones?.find(m => m.active)?.id || data.milestones?.[0]?.id || null);

            setActiveMilestoneId(newActiveMilestoneId);

        } catch (err) {
            setError(getErrorMessage(err, 'Failed to load project details.'));
            setProjectData(null);
            setActiveMilestoneId(null);
        } finally {
            if (showLoader) setIsLoading(false);
        }
    }, [projectId, activeMilestoneId]); // Include activeMilestoneId to potentially reset if deleted

    // --- User Search for Invite ---
    const searchUsers = useCallback(async () => {
        if (!debouncedInviteSearchQuery || debouncedInviteSearchQuery.length < 2) {
            setInviteSearchResults([]); setIsSearchingUsers(false); return;
        }
        setIsSearchingUsers(true); setInviteError(null);
        try {
            const users = await apiClient<SimpleUserDto[]>(`/users?search=${encodeURIComponent(debouncedInviteSearchQuery)}`);
            const currentMemberIds = new Set(projectData?.members.map(m => m.userId) || []);
            const ownerId = projectData?.owner.id;
            const filteredUsers = users.filter(u => !currentMemberIds.has(u.id) && u.id !== ownerId);
            setInviteSearchResults(filteredUsers);
        } catch (err) {
            setInviteError(getErrorMessage(err, 'Failed to search users.'));
            setInviteSearchResults([]);
        } finally { setIsSearchingUsers(false); }
    }, [debouncedInviteSearchQuery, projectData?.members, projectData?.owner.id]);

    // --- Effects ---
    useEffect(() => {
        if (initialCheckComplete) { fetchProjectDetails(); }
    }, [fetchProjectDetails, initialCheckComplete]);

    useEffect(() => { searchUsers(); }, [searchUsers]);

    // --- Action Handlers ---
    const handleMilestoneClick = (milestoneId: string) => {
        setActiveMilestoneId(milestoneId);
    };

    // --- Add Milestone Action ---
    const handleAddMilestoneSave = async () => {
        if (!projectId || !isOwner || !newMilestoneData.title || !newMilestoneData.date) {
            setAddMilestoneError("Milestone title and date are required.");
            return;
        }
        setIsAddingMilestone(true); setAddMilestoneError(null);
        try {
            // Use CreateMilestoneInput type if defined, or create payload directly
            const payload: { title: string; date: string } = {
                title: newMilestoneData.title,
                date: newMilestoneData.date.toISOString(), // Send date as ISO string
            };
            // Assuming the endpoint is POST /projects/:projectId/milestones
            await apiClient<MilestoneDto>(`/projects/${projectId}/milestones`, { method: 'POST', body: payload });
            closeAddMilestoneModal();
            setNewMilestoneData({ title: '', date: null }); // Reset form
            fetchProjectDetails(false); // Refetch
        } catch (err) {
            setAddMilestoneError(getErrorMessage(err, 'Failed to add milestone.'));
        } finally {
            setIsAddingMilestone(false);
        }
    };

    const handleRemoveMember = async (memberUserId: string) => {
        if (!projectId || !isOwner) return;
        if (window.confirm('Are you sure you want to remove this member?')) {
            setIsProcessingMember(memberUserId); setError(null);
            try {
                await apiClient<void>(`/projects/${projectId}/members/${memberUserId}`, { method: 'DELETE' });
                fetchProjectDetails(false);
            } catch (err) { setError(getErrorMessage(err, 'Failed to remove team member.')); }
            finally { setIsProcessingMember(null); }
        }
    };
    const handleInviteMember = async () => {
        if (!inviteUserId || !projectId || !isOwner) { setInviteError("Please select a user to invite."); return; }
        setIsInvitingUser(true); setInviteError(null);
        try {
            const payload: InviteUserDto = { userId: inviteUserId };
            await apiClient<ApplicationDto>(`/projects/${projectId}/invite`, { method: 'POST', body: payload });
            closeInviteModal(); setInviteSearchQuery(''); setInviteUserId(null); setInviteSearchResults([]);
        } catch (err) { setInviteError(getErrorMessage(err, 'Failed to send invitation.')); }
        finally { setIsInvitingUser(false); }
    };
    const handleAddTask = async () => {
        if (!newTaskName.trim() || !activeMilestoneId || !projectId || !isOwner) { setAddTaskError("Task Name is required."); return; }
        setIsAddingTask(true); setAddTaskError(null);
        try {
            const payload: CreateTaskDto = { name: newTaskName.trim(), description: newTaskDescription.trim() || 'No description.' };
            await apiClient<TaskDto>(`/projects/${projectId}/milestones/${activeMilestoneId}/tasks`, { method: 'POST', body: payload });
            closeAddTaskModal(); setNewTaskName(''); setNewTaskDescription(''); fetchProjectDetails(false);
        } catch (err) { setAddTaskError(getErrorMessage(err, 'Failed to add task.')); }
        finally { setIsAddingTask(false); }
    };
    const handleOpenAssignTaskModal = (taskId: string, currentAssigneeId: string | null | undefined) => {
        setAssigningTaskId(taskId); setAssignTaskUserId(currentAssigneeId ?? null); setAssignTaskError(null); openAssignTaskModal();
    };
    const handleAssignTaskSave = async () => {
        if (!assigningTaskId || !activeMilestoneId || !projectId || !isOwner) return;
        setIsAssigningTask(true); setAssignTaskError(null);
        try {
            const payload: AssignTaskDto = { assigneeId: assignTaskUserId || null };
            await apiClient<TaskDto>(`/projects/${projectId}/milestones/${activeMilestoneId}/tasks/${assigningTaskId}/assign`, { method: 'PATCH', body: payload });
            closeAssignTaskModal(); fetchProjectDetails(false);
        } catch (err) { setAssignTaskError(getErrorMessage(err, 'Failed to assign task.')); }
        finally { setIsAssigningTask(false); }
    };
    const handleToggleTaskStatus = async (task: TaskDto) => {
        if (!activeMilestoneId || !projectId || !isOwner || isProcessingTask === task.id || task.milestoneId !== activeMilestoneId) return;
        const newStatus = task.status === 'Done' ? 'To Do' : 'Done';
        setIsProcessingTask(task.id); setError(null);
        try {
            const payload: UpdateTaskDto = { status: newStatus };
            await apiClient<TaskDto>(`/projects/${projectId}/milestones/${activeMilestoneId}/tasks/${task.id}`, { method: 'PATCH', body: payload });
            fetchProjectDetails(false);
        } catch (err) { setError(getErrorMessage(err, 'Failed to update task status.')); }
        finally { setIsProcessingTask(null); }
    };
    const handleDeleteTask = async (taskId: string) => {
        if (!activeMilestoneId || !projectId || !isOwner || isProcessingTask === taskId) return;
        const taskToDelete = activeMilestone?.tasks?.find(t => t.id === taskId);
        if (!taskToDelete) return;
        if (window.confirm('Are you sure you want to delete this task?')) {
            setIsProcessingTask(taskId); setError(null);
            try {
                await apiClient<void>(`/projects/${projectId}/milestones/${activeMilestoneId}/tasks/${taskId}`, { method: 'DELETE' });
                fetchProjectDetails(false);
            } catch (err) { setError(getErrorMessage(err, 'Failed to delete task.')); }
            finally { setIsProcessingTask(null); }
        }
    };

    // --- Milestone Actions - Added ---
    const handleOpenEditMilestoneModal = (milestone: MilestoneDto) => {
        setEditingMilestone(milestone);
        setEditMilestoneData({ title: milestone.title, date: new Date(milestone.date) }); // Convert string date to Date object
        setEditMilestoneError(null);
        openEditMilestoneModal();
    };

    const handleEditMilestoneSave = async () => {
        if (!editingMilestone || !projectId || !isOwner || !editMilestoneData.title || !editMilestoneData.date) {
            setEditMilestoneError("Milestone title and date are required.");
            return;
        }
        setIsSavingMilestone(true); setEditMilestoneError(null);
        try {
            const payload: UpdateMilestoneDto = {
                title: editMilestoneData.title,
                date: editMilestoneData.date.toISOString(), // Send date as ISO string
            };
            await apiClient<MilestoneDto>(`/projects/${projectId}/milestones/${editingMilestone.id}`, { method: 'PATCH', body: payload });
            closeEditMilestoneModal();
            fetchProjectDetails(false); // Refetch
        } catch (err) {
            setEditMilestoneError(getErrorMessage(err, 'Failed to update milestone.'));
        } finally {
            setIsSavingMilestone(false);
        }
    };

    const handleDeleteMilestone = async (milestoneId: string) => {
        if (!projectId || !isOwner || isProcessingMilestone === milestoneId) return;
        if (window.confirm('Are you sure you want to delete this milestone and all its tasks?')) {
            setIsProcessingMilestone(milestoneId); setError(null);
            try {
                await apiClient<void>(`/projects/${projectId}/milestones/${milestoneId}`, { method: 'DELETE' });
                // If the deleted milestone was the active one, reset activeMilestoneId
                if (activeMilestoneId === milestoneId) {
                    setActiveMilestoneId(null);
                }
                fetchProjectDetails(false); // Refetch
            } catch (err) {
                setError(getErrorMessage(err, 'Failed to delete milestone.'));
            } finally {
                setIsProcessingMilestone(null);
            }
        }
    };

    const handleActivateMilestone = async (milestoneId: string) => {
        if (!projectId || !isOwner) return;
        setIsProcessingMilestone(milestoneId); setError(null);
        try {
            await apiClient<MilestoneDto>(`/projects/${projectId}/milestones/${milestoneId}/activate`, { method: 'PATCH' });
            fetchProjectDetails(false);
        } catch (err) {
            setError(getErrorMessage(err, 'The milestone could not be set as current.'));
        } finally {
            setIsProcessingMilestone(null);
        }
    };

    // --- Render Loading/Error ---
    if (isLoading || !initialCheckComplete) {
        return (
            <Container size="lg" py="xl">
                <Stack gap="md" aria-busy="true" aria-label="Loading project">
                    <Skeleton height={36} width="50%" /><Skeleton height={16} width="70%" /><Skeleton height={140} /><Skeleton height={260} />
                </Stack>
            </Container>
        );
    }
    if (!projectData) {
        return (
            <Container size="lg" py="xl">
                <ApiErrorState message={error ?? 'Project not found or you do not have access.'} onRetry={() => fetchProjectDetails()} />
            </Container>
        );
    }

    // --- Render Page ---
    const milestones = projectData.milestones ?? [];
    return (
        <Container size="lg" py="xl">
            <Stack gap="xl">
                <Stack gap="xs">
                    <Anchor component={Link} to="/my-projects" fz="sm">Back to my projects</Anchor>
                    <Group justify="space-between" align="flex-start">
                        <Title order={1} fz="h2">{projectData.title}</Title>
                        <Group gap="xs">
                            <Button component={Link} to={`/project/${projectData.id}`} variant="default" size="sm">View public page</Button>
                            {isOwner && <Button component={Link} to="/my-applications" variant="default" size="sm">Review applicants</Button>}
                        </Group>
                    </Group>
                    <Text c="gray.8" lh={1.6} maw={760}>{projectData.description}</Text>
                    {!isOwner && <Text c="gray.7" fz="sm">You are a member of this project. Only the owner can change milestones, tasks and members.</Text>}
                </Stack>

                {error && <Alert color="red" variant="light" role="alert" withCloseButton onClose={() => setError(null)}>{error}</Alert>}

                <Stack gap="md" component="section" aria-labelledby="team-heading">
                    <Group justify="space-between">
                        <Title order={2} fz="h4" id="team-heading">Team</Title>
                        {isOwner && <Button size="sm" variant="default" onClick={openInviteModal} leftSection={<IconUserPlus size={16} />}>Invite a member</Button>}
                    </Group>
                    <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="sm" component="ul" p={0} m={0} style={{ listStyle: 'none' }}>
                        {projectData.members.map((member: ProjectMemberDto) => (
                            <Paper key={member.userId} withBorder p="sm" radius="md" component="li">
                                <Group justify="space-between" wrap="nowrap">
                                    <Group gap="sm" wrap="nowrap" style={{ minWidth: 0 }}>
                                        <Avatar src={member.user.avatarUrl || undefined} alt="" radius="xl" />
                                        <div style={{ minWidth: 0 }}>
                                            <Anchor component={Link} to={`/profile/${member.userId}`} c="dark" fw={500} lineClamp={1}>{getUserDisplayName(member.user)}</Anchor>
                                            <Text c="gray.7" fz="sm">{member.role}</Text>
                                        </div>
                                    </Group>
                                    {isOwner && member.userId !== projectData.owner.id && (
                                        <ActionIcon variant="subtle" color="red" aria-label={`Remove ${getUserDisplayName(member.user)}`}
                                                    onClick={() => handleRemoveMember(member.userId)} loading={isProcessingMember === member.userId} disabled={!!isProcessingMember}>
                                            <IconTrash size={18} />
                                        </ActionIcon>
                                    )}
                                </Group>
                            </Paper>
                        ))}
                    </SimpleGrid>
                </Stack>

                <Stack gap="md" component="section" aria-labelledby="milestones-heading">
                    <Group justify="space-between">
                        <Title order={2} fz="h4" id="milestones-heading">Milestones and tasks</Title>
                        {isOwner && (
                            <Button size="sm" variant="default" leftSection={<IconPlus size={16} />}
                                    onClick={() => { setNewMilestoneData({ title: '', date: null }); setAddMilestoneError(null); openAddMilestoneModal(); }}>
                                Add milestone
                            </Button>
                        )}
                    </Group>

                    {milestones.length === 0 ? (
                        <Text c="gray.7">No milestones yet.{isOwner ? ' Add one to start planning tasks.' : ''}</Text>
                    ) : (
                        <Grid gutter="lg">
                            <Grid.Col span={{ base: 12, md: 5 }}>
                                <Stack gap="xs" component="ul" p={0} m={0} style={{ listStyle: 'none' }}>
                                    {milestones.map((milestone) => {
                                        const selected = activeMilestoneId === milestone.id;
                                        return (
                                            <Paper key={milestone.id} component="li" withBorder radius="md" p="xs"
                                                   style={{ borderColor: selected ? 'var(--mantine-color-mainBlue-7)' : undefined, borderWidth: selected ? 2 : 1 }}>
                                                <Group justify="space-between" wrap="nowrap" gap="xs">
                                                    <UnstyledButton onClick={() => handleMilestoneClick(milestone.id)} aria-pressed={selected} style={{ flex: 1, minWidth: 0, padding: 4 }}>
                                                        <Text fz="xs" c="gray.7">{dayjs(milestone.date).format('D MMM YYYY')}{milestone.active ? ' - current' : ''}</Text>
                                                        <Text fw={500} lineClamp={2}>{milestone.title}</Text>
                                                    </UnstyledButton>
                                                    {isOwner && (
                                                        <Group gap={2} wrap="nowrap">
                                                            <ActionIcon variant="subtle" color="gray" aria-label={`Edit ${milestone.title}`} onClick={() => handleOpenEditMilestoneModal(milestone)} disabled={isProcessingMilestone === milestone.id}>
                                                                <IconPencil size={16} />
                                                            </ActionIcon>
                                                            <ActionIcon variant="subtle" color="red" aria-label={`Delete ${milestone.title}`} onClick={() => handleDeleteMilestone(milestone.id)} loading={isProcessingMilestone === milestone.id} disabled={!!isProcessingMilestone}>
                                                                <IconTrash size={16} />
                                                            </ActionIcon>
                                                        </Group>
                                                    )}
                                                </Group>
                                            </Paper>
                                        );
                                    })}
                                </Stack>
                            </Grid.Col>

                            <Grid.Col span={{ base: 12, md: 7 }}>
                                {activeMilestone ? (
                                    <Stack gap="sm">
                                        <Group justify="space-between" align="flex-start">
                                            <Title order={3} fz="h5">{activeMilestone.title}</Title>
                                            <Group gap="xs">
                                                {isOwner && !activeMilestone.active && (
                                                    <Button size="xs" variant="default" onClick={() => handleActivateMilestone(activeMilestone.id)} loading={isProcessingMilestone === activeMilestone.id}>Set as current</Button>
                                                )}
                                                {isOwner && <Button size="xs" variant="default" onClick={openAddTaskModal} leftSection={<IconPlus size={14} />}>Add task</Button>}
                                            </Group>
                                        </Group>
                                        {(activeMilestone.tasks?.length ?? 0) === 0 ? (
                                            <Text c="gray.7" fz="sm">No tasks in this milestone yet.</Text>
                                        ) : (
                                            <Stack gap="xs" component="ul" p={0} m={0} style={{ listStyle: 'none' }}>
                                                {activeMilestone.tasks!.map((task) => (
                                                    <Paper key={task.id} component="li" withBorder p="sm" radius="md">
                                                        <Group justify="space-between" wrap="nowrap" align="flex-start">
                                                            <Group gap="sm" wrap="nowrap" align="flex-start" style={{ minWidth: 0 }}>
                                                                {isOwner ? (
                                                                    <Checkbox mt={2} checked={task.status === 'Done'} aria-label={`Mark ${task.name} ${task.status === 'Done' ? 'to do' : 'done'}`}
                                                                              onChange={() => handleToggleTaskStatus(task)} disabled={!!isProcessingTask} />
                                                                ) : (
                                                                    <Badge variant="light" color={task.status === 'Done' ? 'green' : 'gray'} c="dark" tt="none">{task.status}</Badge>
                                                                )}
                                                                <div style={{ minWidth: 0 }}>
                                                                    <Text fw={500} td={task.status === 'Done' ? 'line-through' : undefined}>{task.name}</Text>
                                                                    {task.description && task.description !== 'No description.' && <Text fz="sm" c="gray.7">{task.description}</Text>}
                                                                    <Text fz="xs" c="gray.7" mt={2}>{task.assignee ? `Assigned to ${getUserDisplayName(task.assignee)}` : 'Unassigned'}</Text>
                                                                </div>
                                                            </Group>
                                                            {isOwner && (
                                                                <Group gap={2} wrap="nowrap">
                                                                    <ActionIcon variant="subtle" color="gray" aria-label={`Assign ${task.name}`} onClick={() => handleOpenAssignTaskModal(task.id, task.assigneeId)}><IconUserPlus size={18} /></ActionIcon>
                                                                    <ActionIcon variant="subtle" color="red" aria-label={`Delete ${task.name}`} onClick={() => handleDeleteTask(task.id)} loading={isProcessingTask === task.id} disabled={!!isProcessingTask}><IconTrash size={18} /></ActionIcon>
                                                                </Group>
                                                            )}
                                                        </Group>
                                                    </Paper>
                                                ))}
                                            </Stack>
                                        )}
                                    </Stack>
                                ) : (
                                    <Text c="gray.7" fz="sm">Select a milestone to see its tasks.</Text>
                                )}
                            </Grid.Col>
                        </Grid>
                    )}
                </Stack>

                {/* --- Modals --- */}
                {/* Invite Member Modal */}
                <Modal radius="md" opened={inviteModalOpened} onClose={closeInviteModal} title="Invite a member" centered>
                    <Stack>
                        {inviteError && <Alert color="red" variant="light" role="alert" title="The invitation was not sent" withCloseButton onClose={() => setInviteError(null)}>{inviteError}</Alert>}
                        <Select label="Find a person by name" placeholder="Type at least two letters" data={inviteSearchResults.map(u => ({ value: u.id, label: getUserDisplayName(u) }))} searchable onSearchChange={setInviteSearchQuery} searchValue={inviteSearchQuery} value={inviteUserId} onChange={setInviteUserId} rightSection={isSearchingUsers ? <Loader size="xs" /> : null} nothingFoundMessage="No users found" />
                        <Group justify="flex-end" mt="md"><Button variant="default" onClick={closeInviteModal} disabled={isInvitingUser}>Cancel</Button><Button onClick={handleInviteMember} loading={isInvitingUser} disabled={!inviteUserId || isInvitingUser}>Send invitation</Button></Group>
                    </Stack>
                </Modal>

                {/* Add Task Modal */}
                <Modal radius="md" opened={addTaskModalOpened} onClose={closeAddTaskModal} title="Add a task" centered>
                    <Stack>
                        {addTaskError && <Alert color="red" variant="light" role="alert" title="The task was not added" withCloseButton onClose={() => setAddTaskError(null)}>{addTaskError}</Alert>}
                        <TextInput required label="Task name" value={newTaskName} onChange={(e) => setNewTaskName(e.currentTarget.value)} />
                        <Textarea label="Description (optional)" value={newTaskDescription} onChange={(e) => setNewTaskDescription(e.currentTarget.value)} minRows={3} />
                        <Group justify="flex-end" mt="md"><Button variant="default" onClick={closeAddTaskModal} disabled={isAddingTask}>Cancel</Button><Button onClick={handleAddTask} loading={isAddingTask}>Add task</Button></Group>
                    </Stack>
                </Modal>

                {/* Assign Task Modal */}
                <Modal radius="md" opened={assignTaskModalOpened} onClose={closeAssignTaskModal} title="Assign Task" centered>
                    <Stack>
                        {assignTaskError && <Alert color="red" variant="light" role="alert" title="The task was not assigned" withCloseButton onClose={() => setAssignTaskError(null)}>{assignTaskError}</Alert>}
                        <Select label="Assign to" placeholder="Unassigned" data={memberOptions} value={assignTaskUserId} onChange={setAssignTaskUserId} clearable />
                        <Group justify="flex-end" mt="md"><Button variant="default" onClick={closeAssignTaskModal} disabled={isAssigningTask}>Cancel</Button><Button onClick={handleAssignTaskSave} loading={isAssigningTask}>Save</Button></Group>
                    </Stack>
                </Modal>

                {/* Edit Milestone Modal */}
                <Modal opened={editMilestoneModalOpened} onClose={closeEditMilestoneModal} title="Edit Milestone" centered radius="md">
                    <Stack>
                        {editMilestoneError && <Alert color="red" variant="light" role="alert" title="Not saved" withCloseButton onClose={() => setEditMilestoneError(null)}>{editMilestoneError}</Alert>}
                        <TextInput
                            required label="Title"
                            value={editMilestoneData.title}
                            onChange={(e) => setEditMilestoneData(d => ({ ...d, title: e.currentTarget.value }))}
                        />
                        <DateInput
                            required label="Date" placeholder="Pick a date"
                            value={editMilestoneData.date}
                            onChange={(date) => setEditMilestoneData(d => ({ ...d, date: date }))}
                            valueFormat="D MMM YYYY"
                        />
                        <Group justify="flex-end" mt="md">
                            <Button variant="default" onClick={closeEditMilestoneModal} disabled={isSavingMilestone}>Cancel</Button>
                            <Button onClick={handleEditMilestoneSave} loading={isSavingMilestone}>Save</Button>
                        </Group>
                    </Stack>
                </Modal>
                <Modal radius="md" opened={addMilestoneModalOpened} onClose={closeAddMilestoneModal} title="Add a milestone" centered>
                    <Stack>
                        {addMilestoneError && <Alert color="red" variant="light" role="alert" title="Not saved" withCloseButton onClose={() => setAddMilestoneError(null)}>{addMilestoneError}</Alert>}
                        <TextInput
                            required label="Title"
                            value={newMilestoneData.title}
                            onChange={(e) => {
                                const newTitle = e.currentTarget.value;
                                setNewMilestoneData({
                                    title: newTitle,
                                    date: newMilestoneData.date
                                });
                            }}
                        />
                        <DateInput
                            required label="Date" placeholder="Pick a date"
                            value={newMilestoneData.date}
                            onChange={(date) => setNewMilestoneData(d => ({ ...d, date: date }))}
                            valueFormat="D MMM YYYY"
                        />
                        <Group justify="flex-end" mt="md">
                            <Button variant="default" onClick={closeAddMilestoneModal} disabled={isAddingMilestone}>Cancel</Button>
                            <Button onClick={handleAddMilestoneSave} loading={isAddingMilestone}>Add Milestone</Button>
                        </Group>
                    </Stack>
                </Modal>

            </Stack>
        </Container>
    );
}

