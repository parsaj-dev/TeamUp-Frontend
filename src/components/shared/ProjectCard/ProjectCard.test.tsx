import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '../../../test/render';
import { ProjectCard } from './ProjectCard';

describe('ProjectCard', () => {
    it('links the whole card to the project page and shows the key facts', () => {
        renderWithProviders(
            <ProjectCard id="p1" title="SnackMap" description="Find food." skills={['React', 'Go', 'CSS', 'SQL', 'Rust']}
                         tags={['Web App']} numOfMembers="2-4" mentorRequest="looking" />,
        );
        expect(screen.getByRole('link')).toHaveAttribute('href', '/project/p1');
        expect(screen.getByRole('heading', { name: 'SnackMap' })).toBeInTheDocument();
        expect(screen.getByText('2-4 people')).toBeInTheDocument();
        expect(screen.getByText('Looking for a mentor')).toBeInTheDocument();
        expect(screen.getByText('+1 more')).toBeInTheDocument();
        expect(screen.getByText('#Web App')).toBeInTheDocument();
    });

    it('shows why a project was recommended', () => {
        renderWithProviders(<ProjectCard id="p2" title="X" skills={[]} tags={[]} recommendationReasons={['Matches React']} />);
        expect(screen.getByText('Why: Matches React')).toBeInTheDocument();
    });
});
