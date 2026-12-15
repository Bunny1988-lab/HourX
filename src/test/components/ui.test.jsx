import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi } from 'vitest';

import Button from '../../components/Button';
import Badge from '../../components/ui/Badge';
import { SkillCard } from '../../features/discovery';

describe('UI Components', () => {
  it('Button renders its label and handles clicks', async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(<Button onClick={handleClick}>Explore Skills</Button>);

    const button = screen.getByRole('button', { name: 'Explore Skills' });
    expect(button).toBeInTheDocument();

    await user.click(button);
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('Button is disabled when loading is true', () => {
    render(<Button loading={true}>Publishing...</Button>);

    const button = screen.getByRole('button', { name: 'Publishing...' });
    expect(button).toBeDisabled();
  });

  it('Badge displays its label', () => {
    render(<Badge variant="brand">Programming</Badge>);
    expect(screen.getByText('Programming')).toBeInTheDocument();
  });

  it('SkillCard displays supplied skill information', () => {
    const sampleSkill = {
      id: 42,
      name: 'React Testing Basics',
      description: 'Learn unit and component testing with Vitest.',
      category: 'Programming',
      level: 'Beginner',
      teacher: 'Aarav Sharma',
      creditsPerHour: 1.5,
      rating: 4.9,
    };

    render(
      <MemoryRouter>
        <SkillCard skill={sampleSkill} />
      </MemoryRouter>
    );

    expect(screen.getByText('React Testing Basics')).toBeInTheDocument();
    expect(screen.getByText('Programming')).toBeInTheDocument();
    expect(screen.getByText('Aarav Sharma')).toBeInTheDocument();
    expect(screen.getByText('1.5 Credit / hr')).toBeInTheDocument();
    expect(screen.getByRole('link')).toHaveAttribute('href', '/skill/42');
  });
});
