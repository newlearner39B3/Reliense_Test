---
name: testing-skill
description: Maintain a clear, evidence-based record of test scenarios and their pending, passed, failed, or blocked status. Use when planning, running, investigating, or reporting tests for a project change.
argument-hint: [feature or changed area]
---

# Test Scenario Tracking

Use this skill to plan appropriate tests, execute available checks when requested or authorized, and keep the status of each relevant scenario clear.

## Workflow

1. **Understand the project and change**
   - Read applicable repository instructions and testing documentation before selecting commands or expected behavior.
   - Inspect the relevant implementation, existing tests, test configuration, and package scripts.
   - Separate implemented behavior from assumptions and proposed requirements. Do not invent expected behavior when the product contract is unclear.

2. **Build a scenario ledger**
   - Identify happy paths, input boundaries, validation failures, unavailable resources, error handling, and regression cases relevant to the change.
   - Give each scenario a stable, concise ID and record its expected result.
   - Track each scenario with: `ID`, `area`, `scenario`, `expected result`, `status`, `command/evidence`, `actual result`, and `failure or next action`.
   - Start unexecuted scenarios as **Pending**. Existing test code proves coverage exists, not that tests have passed in the current run.

3. **Choose and run checks**
   - Prefer the smallest targeted test command that covers the change, then run broader regression checks when appropriate.
   - Use the project's documented commands and existing test tools. Do not install dependencies or add a test framework unless the task requires it or a missing-dependency failure justifies it.
   - If a check cannot run, investigate available project-supported alternatives. If still blocked, record the exact reason; do not report it as passed.

4. **Investigate failures**
   - Record the failing scenario, command, relevant output, environment details, and likely owner or next action.
   - Determine whether the cause is the change, a pre-existing issue, or the test environment.
   - Make or recommend only in-scope corrections. Never delete, skip, weaken, or silently ignore a failing test to obtain a passing result.
   - After a correction, rerun the failing test and the relevant regression suite. Update the ledger with the new result while retaining important failure history.

5. **Maintain the record**
   - Update an existing issue, pull request, project task tracker, or test-results ledger when one is available and appropriate.
   - If no durable tracker exists, provide the ledger in the response. Do not create a new tracking file unless requested or established by repository convention.
   - Keep pending, failed, and blocked scenarios visible, including the next action needed for each.

6. **Report evidence**
   - Summarize changed files, commands actually run, pass/fail/blocked counts, failure investigations, reruns, and remaining work.
   - Distinguish automated tests from manual checks and from scenarios that are only planned.
   - Never claim a test, build, or manual check passed unless it was actually executed and its result was observed.

## Status definitions

- **Pending**: identified but not executed.
- **Passed**: executed and met its expected result.
- **Failed**: executed and did not meet its expected result.
- **Blocked**: could not be executed because of a dependency, environment, access, or other obstacle.
- **Not applicable**: excluded from the current scope with a brief reason.

## Ledger template

| ID | Area | Scenario | Expected result | Status | Command/evidence | Actual result / next action |
|---|---|---|---|---|---|---|
| TEST-01 | Example | Describe one behavior to verify | Describe the observable outcome | Pending | Not run | Run the relevant test |

## Reliance Digital project notes

For this workspace, first consult the [project testing guide](../../../TESTING.md) for the current API behavior, test scenarios, data-isolation rules, commands, and known tooling gaps.

- Backend automated tests use `pytest`; run them from `backend/` with `python -m pytest`.
- Frontend scripts are defined in `frontend/package.json`. At present, the frontend has build and development scripts but no configured frontend test runner.
- The backend uses in-memory product data. Tests that mutate stock must restore the original state, including when assertions fail.
- Treat a missing test runner or unavailable command as a blocker to the corresponding check, not as evidence of a pass.
