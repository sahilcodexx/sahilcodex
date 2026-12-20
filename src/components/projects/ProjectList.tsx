'use client';

import React, { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem } from '@/components/ui/dropdown-menu';
import Link from 'next/link';
import Container from '@/components/layouts/Container';
import ProjectCard from '@/components/projects/ProjectCard';
import SectionHeading from '../common/SectionHeading';
import RepeatSeparator from '../ui/repeat-separator';

interface ProjectItem {
  id: string;
  status: string;
  title: string;
  description: string;
  img: {
    src: string;
    alt: string;
  };
  links: {
    website: string;
    github: string;
    details: string;
  };
  technologies: Array<{ name: string }>;
  isWorking: boolean;
  isBuilding: boolean;
  isBulding?: boolean; // Support historical typo safely
  details: boolean;
}

const statusOptions = [
  { value: 'completed', label: 'Completed' },
  { value: 'in-progress', label: 'In development' },
  { value: 'planning', label: 'Upcoming' },
];

function FilterMenu({ label, value, options, onChange }: {
  label: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  onChange: (value: string) => void;
}) {
  const selected = options.find((option) => option.value === value);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="h-auto min-h-8 max-w-full gap-2 whitespace-normal text-left" aria-label={`${label}: ${selected?.label || 'All'}`}>
          <span>{selected ? `${label}: ${selected.label}` : `All ${label === 'Technology' ? 'technologies' : 'statuses'}`}</span>
          <ChevronDown className="size-3.5 shrink-0" aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="max-h-72 overflow-y-auto">
        <DropdownMenuRadioGroup value={value} onValueChange={onChange} aria-label={label}>
          <DropdownMenuRadioItem value="">All {label === 'Technology' ? 'technologies' : 'statuses'}</DropdownMenuRadioItem>
          {options.map((option) => (
            <DropdownMenuRadioItem key={option.value} value={option.value}>{option.label}</DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function ProjectsView({ projects, queryString }: { projects: ProjectItem[]; queryString: string }) {
  const params = new URLSearchParams(queryString);
  const searchQuery = params.get('q') || '';
  const technologies = [...new Map(projects.flatMap((project) =>
    project.technologies.map(({ name }) => [name.toLowerCase(), name] as const)
  )).values()].sort((a, b) => a.localeCompare(b));
  const technology = technologies.find((name) => name.toLowerCase() === params.get('tech')?.toLowerCase()) || '';
  const status = statusOptions.find((option) => option.value === params.get('status')?.toLowerCase())?.value || '';
  const hasFilters = Boolean(searchQuery || technology || status || params.has('tech') || params.has('status'));

  function updateFilters(updates: Record<string, string>, replace = false) {
    const url = new URL(window.location.href);
    for (const [key, value] of Object.entries(updates)) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    const nextUrl = `${url.pathname}${url.search}${url.hash}`;
    if (nextUrl === `${window.location.pathname}${window.location.search}${window.location.hash}`) return;
    window.history[replace ? 'replaceState' : 'pushState'](null, '', nextUrl);
  }
  const setSearchQuery = (value: string) => updateFilters({ q: value }, true);
  const clearFilters = () => updateFilters({ q: '', tech: '', status: '' });
  const query = searchQuery.trim().toLowerCase();
  const filteredProjects = projects.filter((project) => {
    const matchesSearch = project.title.toLowerCase().includes(query) ||
      project.description.toLowerCase().includes(query) ||
      project.technologies.some((tech) => tech.name.toLowerCase().includes(query));
    return matchesSearch && (!technology || project.technologies.some((tech) => tech.name.toLowerCase() === technology.toLowerCase())) &&
      (!status || project.status === status);
  });

  return (
    <Container>
      <RepeatSeparator cn="dark:opacity-40" />

      <div>
        <div>
          <SectionHeading
            classname=" text-neutral-400 dark:text-neutral-500 font-medium "
            heading="Projects"
          />
          <h1 className="screen-line-bottom px-4 text-3xl font-semibold tracking-tight text-balance">
            Showcase of my work
          </h1>
        </div>
        <div className="screen-line-top screen-line-bottom flex items-center justify-between p-2">
          <Link
            data-slot="button"
            data-variant="link"
            data-size="sm"
            className="group/button focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 text-muted-foreground hover:text-foreground inline-flex h-7 shrink-0 items-center justify-center gap-2 rounded-[min(var(--radius-lg),10px)] border border-none border-transparent bg-clip-padding px-0 text-sm font-medium whitespace-nowrap decoration-1 underline-offset-3 outline-none select-none hover:no-underline focus-visible:ring-3 active:scale-none disabled:pointer-events-none disabled:opacity-50 in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 aria-invalid:ring-3 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"
            href="/"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-arrow-left"
              aria-hidden="true"
            >
              <path d="m12 19-7-7 7-7" />
              <path d="M19 12H5" />
            </svg>
            Back
          </Link>
          <div
            data-slot="input-group"
            role="group"
            className="group/input-group border-input has-[[data-slot=input-group-control]:focus-visible]:border-ring has-[[data-slot=input-group-control]:focus-visible]:ring-ring/50 has-[[data-slot][aria-invalid=true]]:border-destructive has-[[data-slot][aria-invalid=true]]:ring-destructive/20 dark:bg-input/30 dark:has-[[data-slot][aria-invalid=true]]:ring-destructive/40 relative flex h-9 w-40 min-w-0 items-center rounded-lg border shadow-none outline-none in-data-[slot=combobox-content]:focus-within:border-inherit in-data-[slot=combobox-content]:focus-within:ring-0 has-[[data-slot=input-group-control]:focus-visible]:ring-3 has-[[data-slot][aria-invalid=true]]:ring-3 has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col has-[>textarea]:h-auto sm:w-64 has-[>[data-align=block-end]]:[&>input]:pt-3 has-[>[data-align=block-start]]:[&>input]:pb-3 has-[>[data-align=inline-end]]:[&>input]:pr-1.5 has-[>[data-align=inline-start]]:[&>input]:pl-1.5"
          >
            <input
              data-slot="input-group-control"
              className="border-input file:text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 h-9 w-full min-w-0 flex-1 rounded-none border-0 bg-transparent px-2.5 py-1 text-base shadow-none ring-0 outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium focus-visible:ring-0 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:ring-0 md:text-sm dark:bg-transparent"
              placeholder="Search Projects…"
              aria-label="Search projects"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <div
              role="group"
              data-slot="input-group-addon"
              data-align="inline-start"
              className="text-muted-foreground order-first flex h-auto cursor-text items-center justify-center gap-2 py-1.5 pl-2 text-sm font-medium select-none group-data-[disabled=true]/input-group:opacity-50 has-[>button]:-ml-1 has-[>kbd]:ml-[-0.15rem] [&>kbd]:rounded-[calc(var(--radius)-5px)] [&>svg:not([class*='size-'])]:size-4"
            >
              <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M10.278 11.514a5.824 5.824 0 1 1 1.235-1.235l3.209 3.208A.875.875 0 0 1 14.111 15a.875.875 0 0 1-.624-.278l-3.209-3.208Zm.623-4.69a4.077 4.077 0 1 1-8.154 0 4.077 4.077 0 0 1 8.154 0Z"
                  fill="currentColor"
                  fillRule="evenodd"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div
              role="group"
              data-slot="input-group-addon"
              data-align="inline-end"
              className={`text-muted-foreground order-last flex h-auto cursor-text items-center justify-center gap-2 py-1.5 pr-2.25 text-sm font-medium select-none group-data-[disabled=true]/input-group:opacity-50 has-[>button]:-mr-1 has-[>kbd]:mr-[-0.15rem] [&>kbd]:rounded-[calc(var(--radius)-5px)] [&>svg:not([class*='size-'])]:size-4 ${searchQuery === '' ? 'hidden' : ''}`}
              data-disabled={searchQuery === ''}
            >
              <button
                data-slot="button"
                data-variant="ghost"
                data-size="icon-xs"
                className="group/button focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50 flex size-6 shrink-0 items-center justify-center gap-2 rounded-sm border border-none border-transparent bg-clip-padding p-0 text-sm font-medium whitespace-nowrap shadow-none transition-transform outline-none select-none focus-visible:ring-3 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 has-[>svg]:p-0 aria-invalid:ring-3 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"
                type="button"
                title="Clear"
                aria-label="Clear"
                onClick={() => setSearchQuery('')}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="lucide lucide-x"
                  aria-hidden="true"
                >
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="screen-line-bottom flex flex-wrap items-center gap-2 px-4 py-3">
        <FilterMenu label="Technology" value={technology} options={technologies.map((name) => ({ value: name, label: name }))} onChange={(value) => updateFilters({ tech: value })} />
        <FilterMenu label="Status" value={status} options={statusOptions} onChange={(value) => updateFilters({ status: value })} />
        <span role="status" aria-live="polite" aria-atomic="true" className="text-muted-foreground text-xs sm:ml-auto">
          {filteredProjects.length} {filteredProjects.length === 1 ? 'project' : 'projects'}
        </span>
        {hasFilters && <Button variant="ghost" size="sm" onClick={clearFilters}>Clear filters</Button>}
      </div>
      <RepeatSeparator cn="dark:opacity-40" />
      <div>
        {filteredProjects.length ? <ProjectCard completed={filteredProjects} /> : (
          <div className="flex flex-col items-center gap-3 px-4 py-12 text-center">
            <p className="text-muted-foreground text-sm">No projects match your filters.</p>
            <Button variant="outline" size="sm" onClick={clearFilters}>Clear filters</Button>
          </div>
        )}
      </div>
    </Container>
  );
}

function ProjectsWithFilters({ projects }: { projects: ProjectItem[] }) {
  const params = useSearchParams();
  return <ProjectsView projects={projects} queryString={params.toString()} />;
}

export default function Projects({ projects = [] }: { projects?: ProjectItem[] }) {
  return (
    <Suspense fallback={<ProjectsView projects={projects} queryString="" />}>
      <ProjectsWithFilters projects={projects} />
    </Suspense>
  );
}
