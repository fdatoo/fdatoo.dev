import { describe, it, expect } from 'vitest';
import { projects } from './projects';

describe('projects', () => {
  it('exports the two open-source projects', () => {
    expect(projects).toHaveLength(2);
    expect(projects.map((p) => p.name)).toEqual(['FBI', 'Switchyard']);
  });

  it('every project has a non-empty name, tagline, https href, and icon', () => {
    for (const project of projects) {
      expect(project.name.length).toBeGreaterThan(0);
      expect(project.tagline.length).toBeGreaterThan(0);
      expect(project.href).toMatch(/^https:\/\//);
      expect(project.icon).toBeDefined();
    }
  });
});
