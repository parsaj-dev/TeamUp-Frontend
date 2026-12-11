import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '../../../test/render';
import { ProjectCard } from './ProjectCard';

describe('ProjectCard', () => {
    it('shows the title, first three skills, tags, member range and mentor badge', () => {
        renderWithProviders(
            <ProjectCard id="p1" title="SnackMap" description="Find food." skills={['React', 'Go', 'CSS', 'SQL']}
                         tags={['Web App']} numOfMembers="2-4" mentorRequest="looking" />,
        );
        expect(screen.getAllByText('SnackMap').length).toBeGreaterThan(0);
        expect(screen.getByText('2-4')).toBeInTheDocument();
        expect(screen.getByText('Looking for Mentor')).toBeInTheDocument();
        expect(screen.getByText(/#Web App/)).toBeInTheDocument();
        expect(screen.queryByText(/SQL/)).not.toBeInTheDocument();
    });

    it('shows why a project was recommended', () => {
        renderWithProviders(<ProjectCard id="p2" title="X" skills={[]} tags={[]} recommendationReasons={['Matches React']} />);
        expect(screen.getByText('Matches React')).toBeInTheDocument();
    });
});
