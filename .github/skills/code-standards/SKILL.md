---
name: code-standards
description: Consolidate repository evidence and existing Markdown guidance into a single source of truth for architecture, coding standards, security, testing, APIs, logging, documentation, pull requests, and onboarding. Use this when establishing or refreshing project instructions.
---

# Code Standards

Use this skill to turn repository evidence and existing project guidance into one authoritative instructions document.

## When to use

Use this skill when:

- Creating or updating repository-wide development instructions.
- Consolidating README, contribution, architecture, agent, or other Markdown guidance.
- Onboarding contributors to an existing application.
- A future change needs to verify that it follows the project's established patterns.

## Process

1. Inventory existing Markdown guidance and AI customization files.
   - Read `README.md`, `CONTRIBUTING.md`, and repository-specific instruction files when present.
   - Check for `CLAUDE.md`, `AGENTS.md`, `.cursorrules`, `.cursor/rules/`, `.windsurfrules`, `CONVENTIONS.md`, `AIDER_CONVENTIONS.md`, `.clinerules`, `.cline_rules`, and `.github/copilot-instructions.md`.
   - Preserve guidance that is specific and verifiable; omit or de-emphasize generic advice.

2. Analyze the codebase before writing standards.
   - Identify the technology stack, process boundaries, application entry points, and request/data flow.
   - Examine build manifests, dependency files, test configuration, scripts, and CI configuration.
   - Inspect representative application, API, service, model, state-management, and test files.
   - Trace at least one primary end-to-end workflow from user-facing code through the backend or service boundary.

3. Establish one canonical output file.
   - Prefer updating `.github/copilot-instructions.md` when the repository is intended to provide native Copilot project instructions.
   - If no VS Code/Copilot instructions convention exists, use `instructions.md` at the repository root.
   - Do not create conflicting copies of the same guidance.
   - If `.github/copilot-instructions.md` already exists, improve and consolidate it rather than replacing or duplicating it.

4. Ground every rule in evidence.
   - Cite or describe only patterns demonstrated by the repository.
   - Call out explicit configuration such as ports, CORS origins, validation constraints, response contracts, and in-memory or external state.
   - Distinguish current repository conventions from proposed improvements.
   - Do not present missing tooling or linting as if it exists.

5. Organize the document for practical use.
   - Begin with the project purpose and business context.
   - Document the technology stack and high-level architecture.
   - Explain the main request or data flows.
   - Document project structure and ownership boundaries only at the level needed for navigation.
   - Include exact build, setup, run, test, lint, and formatting commands that exist.
   - Include single-test and targeted-check commands when supported.
   - Define coding conventions, API contracts, error handling, security, testing, logging, documentation, and pull-request standards.
   - Add onboarding steps that reflect the repository's actual setup.

## Required coverage

The resulting instructions should contain:

### Project context

- Product and business purpose.
- Technology stack and runtime versions.
- Two-process or monolithic boundaries.
- Source-of-truth components and external integrations.

### Architecture

- Entry points for the application and API.
- Main modules or services and their responsibilities.
- Data flow and state ownership.
- Separation between HTTP/input handling, domain logic, and persistence or in-memory storage.

### Development commands

- Environment setup and dependency installation.
- Application startup for each process.
- Full test suite commands.
- Targeted test commands.
- Build and preview commands.
- Existing lint, format, type-check, and CI commands.

### Coding conventions

- Naming, formatting, import, and file-layout patterns.
- Framework-specific patterns demonstrated in the codebase.
- Validation and type-safety constraints.
- Rules for preserving existing API contracts and frontend behavior.
- Boundaries that should not be crossed without a documented change.

### API standards

- Route and resource naming.
- Request parsing and query constraints.
- Response models and serialization.
- Status code and error response conventions.
- CORS, authentication, authorization, and environment configuration when applicable.

### Security and reliability

- Existing secret-handling and configuration patterns.
- Input validation and output escaping.
- Dependency and data-access boundaries.
- Error logging and handling without exposing sensitive data.
- Availability of destructive, external, or privileged operations in CI or deployment workflows.

### Testing

- Existing test runner and test organization.
- Public API, integration, UI, and unit-test conventions.
- Test isolation and fixture patterns.
- Expected assertions and cases for changed behavior.
- Required checks for backend and frontend changes.

### Pull requests and documentation

- Documentation files that must stay synchronized with code changes.
- API or user-facing behavior changes that require documentation updates.
- Concise summary and validation expectations for change review.
- Evidence required to show a change is verified.

### Onboarding

- Minimum prerequisites.
- Exact local setup sequence.
- Required terminal/process steps.
- Default URLs and local service dependencies.
- Common reset or restart behavior for in-memory state.

## Output template

Use this structure unless existing repository sections provide a stronger organization:

```markdown
# [Project] Development Instructions

## Project context

## Architecture

## Development commands

## Project structure and ownership

## Coding conventions

## API standards

## Security and reliability

## Testing standards

## Logging and documentation

## Pull-request standards

## Onboarding

## Change checklists
```

Adapt the template to the repository. Remove sections that have no reliable evidence, and add repository-specific sections when needed.

## Validation

Before finishing:

1. Run the relevant setup and validation commands documented in the file.
2. Confirm that every command is supported by a manifest or existing script.
3. Compare the draft against existing Markdown guidance and resolve contradictions.
4. Remove duplicate or generic guidance.
5. Ensure the canonical instructions file is the only project-wide standards document intended for that purpose.
