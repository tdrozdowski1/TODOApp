# Architecture

## Direction

Keep the frontend a feature-oriented modular monolith. Separate todo rules from Angular UI and browser or network infrastructure so local storage can later be replaced by an API without rewriting the screens. Do not select an AWS service or database until backend requirements are clearer.

## Implemented structure

```text
src/app/
  core/
    technical/         Clock and ID-generation abstractions
  features/
    todos/
      domain/          Todo models, types, and pure business rules
      application/    Todo actions, feature state, and query calculations
      data-access/    Repository contract, implementations, and storage mapping
      pages/           Focus, calendar, and insights screens
      components/      Reusable todo form and item UI
```

Keep code close to its feature. Add a `shared/` area only when a UI component is genuinely reused across features.

## Layer responsibilities

- **Domain:** Define todo concepts and deterministic business rules. Do not depend on Angular, local storage, or HTTP.
- **Application:** Coordinate use cases (add, move, complete, delete) and compute view data (calendar entries, summaries, statistics). Keep these operations out of page components.
- **Data access:** Implement persistence behind a repository contract. The current implementation can use local storage; a future implementation can use `HttpClient`. Use an Angular `InjectionToken` to inject the contract.
- **Technical services:** Isolate browser and infrastructure concerns such as storage, HTTP, time, and ID generation.
- **Components:** Pages compose the feature UI. Smaller components render data and emit user actions; they do not persist data or implement domain rules.

## Component test-first standard

For every new or modified Angular component, write focused unit tests before changing the component implementation:

1. Cover the component's responsibility, relevant inputs and outputs, and important user interactions.
2. Run the new tests first and confirm they fail for the expected reason.
3. Implement the smallest change that satisfies the tests, then rerun the tests and the relevant project checks.
4. Use end-to-end tests selectively for critical user journeys; they complement rather than replace component unit tests.

Follow the test framework and conventions already established in the project. This repository uses the Angular CLI Karma/Jasmine runner; run the component suite with `npm test`. In a workspace without a configured runner, add the smallest suitable test setup before component implementation. Do not silently skip component tests.

## Service test-first standard

For every new or modified service in the domain, application, data-access, or technical layer, write focused unit tests before changing the service implementation:

1. Cover the service's main public behavior and its important interactions with dependencies. Prefer fakes or mocks at layer boundaries so tests do not depend on Angular UI, browser storage, or a live network.
2. Run the new tests first and confirm they fail for the expected reason.
3. Implement the smallest change that satisfies the tests, then rerun the tests and relevant project checks.
4. Focus on the main use cases; add error or edge-case tests when they are important to the service contract rather than aiming for exhaustive path coverage.
5. A purely delegating or stateless wrapper with no behavior of its own may be exempt only when the reason is stated in the change.

Do not silently skip service tests. Apply this standard to services and service-like classes in all four layers, including domain, application, data-access, and technical services.

## Modeling decisions

- Keep a todo's planning horizon (`today`, `week`, `month`, `year`, or `backlog`) separate from its optional calendar date.
- Calendar activities have either a valid start/end time or are explicitly marked all-day. Todos without a calendar date remain horizon-only items, not scheduled activities.
- The storage mapper upgrades prior date-only todos to all-day activities so existing local data remains visible in the calendar.
- Keep date and time handling consistent, including the timezone used to determine a completion's day and reporting period.
- A single `completedAt` value cannot preserve past completions if a todo is unchecked. Before relying on durable achievement history, model completion as a separate event or history record.
- Treat local storage as this-browser persistence, not backup, synchronization, or user isolation. A backend must enforce authorization on the server.

## Current implementation and next step

The app now follows this structure. The root component is a navigation shell; todo state and actions live in the feature facade; queries and domain rules are separate; local storage is an adapter behind the repository contract. The Angular CLI Karma/Jasmine runner is configured, and `npm test` runs the component suite. Apply the component and service test-first standards above to future changes.

The calendar page offers a month view and a separate in-app day schedule with hourly rows, an all-day section, and completed activities. The initial local-storage adapter still reads and writes a browser-local list. When a backend is introduced, add an API repository and any needed API DTO mapping without moving network concerns into the domain or page components.
