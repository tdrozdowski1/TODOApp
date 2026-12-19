# Project conventions

- Follow the boundaries and migration direction in [ARCHITECTURE.md](../ARCHITECTURE.md).
- Keep todo business rules independent of Angular components and persistence details.
- Components should not read or write local storage or call HTTP directly; use the feature application layer and repository boundary.
- Preserve current behavior when refactoring, and avoid choosing a backend, database, or AWS service before requirements call for it.
- For every new or modified Angular component, write focused unit tests first, run them to confirm the expected failure, then implement and rerun them. Cover component responsibilities, inputs/outputs, and key interactions; use E2E tests selectively for critical flows. Follow the established test setup, or add a minimal Angular test runner before component implementation if none exists. See [ARCHITECTURE.md](../ARCHITECTURE.md#component-test-first-standard).
- For every new or modified service in the domain, application, data-access, or technical layer, write focused unit tests first, confirm the expected failure, then implement and rerun them. Cover main public behavior and important dependency interactions; use fakes or mocks at layer boundaries. Test error or edge cases when they matter to the service contract, without requiring exhaustive coverage. A purely delegating or stateless wrapper with no behavior of its own may be exempt only when the reason is stated in the change. See [ARCHITECTURE.md](../ARCHITECTURE.md#service-test-first-standard).
- Before every implementation task, including small changes, present a brief plan covering the files or areas to change, the approach, and how the result will be validated.
- After presenting the plan and before editing or running implementation commands, use the `ask_user` tool to ask at least five specific, nonredundant questions tailored to the task. Ask even when the request appears clear; use the questions to confirm scope, expected behavior, edge cases, compatibility, and verification where relevant. Do not ask questions as plain-text commentary.
- Wait for the user's answers before implementation. If the user declines or skips the questions, proceed with conservative assumptions, state those assumptions, and keep the change narrowly scoped.
- Before modifying any existing Markdown file or creating any new workspace file (regardless of extension), show the user the proposed changes and ask for approval. For an existing Markdown file, show the complete proposed diff; for a new file, show its full proposed contents. For large changes, the preview may be split into sections, but show all of it and wait for explicit approval before writing any part of it.
- After implementation work, include a detailed, self-contained `html-preview` report in the final response. Scale its detail to the change, and include:
  - A before/after comparison and a summary of the outcome.
  - Descriptions of each important changed class, interface, service, or component: its responsibility, key methods/data, and how it relates to neighboring layers.
  - At least one concrete example of an important behavior or call flow, using short code snippets or structured pseudocode when helpful.
  - Design choices and trade-offs, validation commands/results, and remaining limitations or follow-up work.
- Explain the changed code rather than listing filenames alone. Do not create a separate HTML file unless requested.
