import type { ImageMetadata } from 'astro';
import fbiIcon from '../assets/projects/fbi.png';
import switchyardIcon from '../assets/projects/switchyard.png';

export interface Project {
  name: string;
  tagline: string;
  href: string;
  icon: ImageMetadata;
}

export const projects: Project[] = [
  {
    name: 'FBI',
    tagline:
      'Run unattended Claude Code agents in ephemeral Docker containers, orchestrated from the browser.',
    href: 'https://github.com/fdatoo/fbi',
    icon: fbiIcon,
  },
  {
    name: 'Switchyard',
    tagline:
      'Self-hosted home automation built on an append-only event log, so every trigger is traceable.',
    href: 'https://github.com/fdatoo/switchyard',
    icon: switchyardIcon,
  },
];
