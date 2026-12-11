import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    ActionIcon, Alert, Button, Group, Input, MultiSelect, Paper, SegmentedControl, Select, Stack, TagsInput, Text,
    TextInput, Textarea, Title,
} from '@mantine/core';
import { DateInput } from '@mantine/dates';
import { IconPlus, IconTrash } from '@tabler/icons-react';
import { apiClient, getErrorMessage } from '@utils/apiClient';
import type { CreateMilestoneInput, CreateProjectPayload, ProjectDto } from '../../../../types/api';

const TEAM_SIZES = [
    { value: '1', label: 'Just me' },
    { value: '2-4', label: '2-4' },
    { value: '5-10', label: '5-10' },
    { value: '10+', label: '10+' },
];
const PROJECT_TYPES = [
    { value: 'in-person', label: 'In person' },
    { value: 'remote', label: 'Remote' },
    { value: 'hybrid', label: 'Hybrid' },
];
const MENTOR_OPTIONS = [
    { value: 'looking', label: 'Looking for a mentor' },
    { value: 'open', label: 'Open to feedback' },
];
const SESSION_OPTIONS = [
    { value: 'one-time', label: 'One-time coffee chat' },
    { value: 'regular', label: 'Regular meetings' },
];
const CATEGORIES = ['Design', 'Development', 'Business', 'Community', 'Content & Media', 'Science'];

type Errors = Partial<Record<'title' | 'description' | 'numOfMembers' | 'requiredSkills' | 'requiredRoles' | 'projectType' | 'milestones', string>>;

export function CreateProjectForm() {
    const navigate = useNavigate();
    const errorSummary = useRef<HTMLDivElement>(null);

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [numOfMembers, setNumOfMembers] = useState('');
    const [requiredSkills, setRequiredSkills] = useState<string[]>([]);
    const [requiredRoles, setRequiredRoles] = useState('');
    const [projectType, setProjectType] = useState('');
    const [mentorRequest, setMentorRequest] = useState<string | null>(null);
    const [preferredMentor, setPreferredMentor] = useState<string | null>(null);
    const [tags, setTags] = useState<string[]>([]);
    const [milestones, setMilestones] = useState<CreateMilestoneInput[]>([]);

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [errors, setErrors] = useState<Errors>({});

    const clear = (key: keyof Errors) => setErrors((prev) => ({ ...prev, [key]: undefined }));

    const updateMilestone = (index: number, patch: Partial<CreateMilestoneInput>) => {
        setMilestones((prev) => prev.map((m, i) => (i === index ? { ...m, ...patch } : m)));
        clear('milestones');
    };

    const validate = (): Errors => {
        const next: Errors = {};
        if (!title.trim()) next.title = 'Enter a project title.';
        if (!description.trim()) next.description = 'Describe the project.';
        if (!numOfMembers) next.numOfMembers = 'Choose a team size.';
        if (requiredSkills.length === 0) next.requiredSkills = 'Add at least one skill you need.';
        if (!requiredRoles.trim()) next.requiredRoles = 'Describe the roles you want to fill.';
        if (!projectType) next.projectType = 'Choose how the team will work.';
        if (milestones.some((m) => !m.title.trim() || !m.date)) next.milestones = 'Give every milestone a title and a date, or remove it.';
        return next;
    };

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitError(null);
        const found = validate();
        setErrors(found);
        if (Object.keys(found).length > 0) {
            requestAnimationFrame(() => errorSummary.current?.focus());
            return;
        }
        setIsSubmitting(true);
        const payload: CreateProjectPayload = {
            title: title.trim(),
            description: description.trim(),
            numOfMembers,
            requiredSkills,
            requiredRoles: requiredRoles.trim(),
            projectType,
            mentorRequest: mentorRequest ?? undefined,
            preferredMentor: preferredMentor ?? undefined,
            tags,
            milestones: milestones.length > 0 ? milestones : undefined,
        };
        try {
            const created = await apiClient<ProjectDto>('/projects', { method: 'POST', body: payload });
            navigate(`/my-project-details/${created.id}`, { replace: true });
        } catch (err) {
            setSubmitError(getErrorMessage(err, 'The project could not be created. Please try again.'));
            setIsSubmitting(false);
        }
    };

    const errorList = Object.values(errors).filter(Boolean);

    return (
        <form onSubmit={submit} noValidate>
            <Stack gap="lg">
                {(errorList.length > 0 || submitError) && (
                    <Alert color="red" variant="light" ref={errorSummary} tabIndex={-1} role="alert" title={submitError ? 'The project was not created' : 'Fix the following'}>
                        {submitError ?? (
                            <ul style={{ margin: 0, paddingLeft: 18 }}>{errorList.map((m) => <li key={m}>{m}</li>)}</ul>
                        )}
                    </Alert>
                )}

                <TextInput label="Title" withAsterisk value={title} maxLength={120}
                           onChange={(e) => { setTitle(e.currentTarget.value); clear('title'); }} error={errors.title} />
                <Textarea label="Description" withAsterisk autosize minRows={4} value={description}
                          description="What is the project, and what will the team build?"
                          onChange={(e) => { setDescription(e.currentTarget.value); clear('description'); }} error={errors.description} />

                <Input.Wrapper label="Team size" withAsterisk error={errors.numOfMembers}>
                    <SegmentedControl fullWidth data={TEAM_SIZES} value={numOfMembers} mt={4}
                                      onChange={(v) => { setNumOfMembers(v); clear('numOfMembers'); }} aria-label="Team size" />
                </Input.Wrapper>
                <Input.Wrapper label="How will the team work?" withAsterisk error={errors.projectType}>
                    <SegmentedControl fullWidth data={PROJECT_TYPES} value={projectType} mt={4}
                                      onChange={(v) => { setProjectType(v); clear('projectType'); }} aria-label="How the team will work" />
                </Input.Wrapper>

                <TagsInput label="Skills you need" withAsterisk placeholder="Type a skill and press Enter" value={requiredSkills}
                           onChange={(v) => { setRequiredSkills(v); clear('requiredSkills'); }} error={errors.requiredSkills} clearable />
                <Textarea label="Roles you want to fill" withAsterisk autosize minRows={2} value={requiredRoles}
                          description="For example: a frontend developer to build the map view."
                          onChange={(e) => { setRequiredRoles(e.currentTarget.value); clear('requiredRoles'); }} error={errors.requiredRoles} />
                <MultiSelect label="Categories" placeholder="Pick any that apply" data={CATEGORIES} value={tags} onChange={setTags} clearable />

                <Group grow align="flex-start">
                    <Select label="Mentoring" placeholder="Not looking" data={MENTOR_OPTIONS} value={mentorRequest} onChange={setMentorRequest} clearable />
                    <Select label="Preferred mentoring session" placeholder="No preference" data={SESSION_OPTIONS} value={preferredMentor} onChange={setPreferredMentor} clearable />
                </Group>

                <Paper withBorder p="md" radius="md">
                    <Stack gap="sm">
                        <Group justify="space-between">
                            <div>
                                <Title order={2} fz="h5">Milestones</Title>
                                <Text c="gray.7" fz="sm">Optional. Key dates for the project.</Text>
                            </div>
                            <Button size="xs" variant="default" leftSection={<IconPlus size={14} />}
                                    onClick={() => setMilestones((prev) => [...prev, { title: '', date: '' }])}>Add milestone</Button>
                        </Group>
                        {errors.milestones && <Text c="red.8" fz="sm">{errors.milestones}</Text>}
                        {milestones.map((m, i) => (
                            <Group key={i} align="flex-end" wrap="nowrap" gap="xs">
                                <TextInput label={i === 0 ? 'Title' : undefined} aria-label={`Milestone ${i + 1} title`} placeholder="Prototype ready" value={m.title}
                                           onChange={(e) => updateMilestone(i, { title: e.currentTarget.value })} style={{ flex: 1 }} />
                                <DateInput label={i === 0 ? 'Date' : undefined} aria-label={`Milestone ${i + 1} date`} placeholder="Pick a date" valueFormat="D MMM YYYY"
                                           value={m.date ? new Date(m.date) : null}
                                           onChange={(d) => updateMilestone(i, { date: d ? new Date(d).toISOString() : '' })} w={150} />
                                <ActionIcon variant="subtle" color="red" aria-label={`Remove milestone ${i + 1}`}
                                            onClick={() => setMilestones((prev) => prev.filter((_, j) => j !== i))}>
                                    <IconTrash size={18} />
                                </ActionIcon>
                            </Group>
                        ))}
                    </Stack>
                </Paper>

                <Group justify="flex-end">
                    <Button variant="default" onClick={() => navigate('/my-projects')} disabled={isSubmitting}>Cancel</Button>
                    <Button type="submit" loading={isSubmitting}>Create project</Button>
                </Group>
            </Stack>
        </form>
    );
}
