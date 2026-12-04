# Reliance Digital Store Operations Testing Guide

## Purpose and scope

This guide describes how to validate the product catalogue and inventory behavior currently implemented in this repository. The current application includes product listing, name search, product details, low-stock inventory, stock updates, and an “order more” control in the frontend.

Sales tracking, customer complaints, store performance reporting, and other capabilities mentioned in the business overview are not implemented in the current code. Do not treat them as existing testable features until they are added.

## Application and test architecture

- The backend is a FastAPI service. Routes and HTTP validation are defined in [`backend/app/main.py`](backend/app/main.py).
- [`backend/app/models.py`](backend/app/models.py) defines the product contract. Product prices must be greater than zero; stock quantities must be non-negative. Stock updates use strict integer validation.
- [`backend/app/services/product_service.py`](backend/app/services/product_service.py) owns the in-memory product collection and list, search, lookup, stock-update, and low-stock behavior.
- Backend tests are in [`backend/tests/test_products.py`](backend/tests/test_products.py). They use a module-level FastAPI `TestClient` and exercise the public HTTP API.
- The React UI is in [`frontend/src/App.jsx`](frontend/src/App.jsx); HTTP requests are centralized in [`frontend/src/api.js`](frontend/src/api.js).
- The product collection is in memory. Restarting the backend resets it to the seed data. Tests that mutate stock must restore the original value, including when an assertion fails.
- The frontend currently has no configured test runner or frontend test script. Do not report frontend scenarios as automated test results unless a test framework is added and the tests are run.

## Current API contracts

| Operation | Request | Expected result |
|---|---|---|
| Health | `GET /health` | `200` and `{"status":"ok"}` |
| List/search | `GET /api/products`; optional `search` query | `200` and a list of products |
| Details | `GET /api/products/{product_id}` | `200` and one product, or `404` with `"Product not found"` |
| Low stock | `GET /api/products/low-stock`; optional `threshold` query, default `5` | `200` and products whose stock is less than or equal to the threshold |
| Update stock | `PATCH /api/products/{product_id}/stock` with `{"stock_quantity": <integer>}` | `200` and the updated product; invalid payloads return `422`, unavailable IDs return `404` |

Listing and low-stock results include active products only. Search is case-insensitive, matches substrings in product names, and trims surrounding whitespace. The product-details lookup currently looks up an ID without filtering on `active`; confirm the intended business rule before treating inactive-product detail behavior as a requirement.

The backend restricts CORS to `http://localhost:5173`. Authentication and authorization are not currently implemented; access-control scenarios should be added if those capabilities are introduced.

## Test scenarios

Use the following matrix when adding coverage or reviewing a test run. “Automated coverage” describes the cases currently represented in the backend test suite; it is not proof that a particular run passed. Check the latest test output for execution results.

| ID | Area | Scenario and expected result | Current automated coverage |
|---|---|---|---|
| API-01 | Health | Health endpoint returns `200` and the expected status body. | Covered |
| API-02 | CORS | Browser requests from `http://localhost:5173` are allowed; an unrelated origin is not granted access. | Not covered by current tests |
| LIST-01 | Listing | List endpoint returns `200`, the expected product IDs, and required product fields. | Covered |
| LIST-02 | Listing | Inactive products are omitted from listing results. | Add if test fixtures can represent inactive products without leaking shared state. |
| SEARCH-01 | Search | A matching product-name substring returns the matching product. | Covered |
| SEARCH-02 | Search | Search ignores case and trims surrounding whitespace. | Covered |
| SEARCH-03 | Search | A term with no match returns `200` and an empty list. | Covered |
| SEARCH-04 | Search | An omitted or empty search returns the full active catalogue. | Covered |
| SEARCH-05 | Search | Search text containing spaces or reserved URL characters is transmitted as a query value, not malformed URL syntax. | Backend query behavior is covered in part; frontend encoding has no automated test. |
| DETAIL-01 | Details | An existing product ID returns `200` and the correct product identity and data. | Covered |
| DETAIL-02 | Details | An unavailable product ID returns `404` with `"Product not found"`. | Covered |
| DETAIL-03 | Details | Product details reflect a successful stock update. | Covered as part of stock-update coverage. |
| DETAIL-04 | Details | A non-integer product ID returns `422`. | Not covered by current tests |
| LOW-01 | Low stock | Omitting `threshold` uses the default value of `5`. | Covered |
| LOW-02 | Low stock | A custom threshold returns active products with `stock_quantity <= threshold`, including a product exactly on the boundary. | Covered |
| LOW-03 | Low stock | A threshold of `0` includes zero-stock products and excludes products with positive stock. | Covered |
| LOW-04 | Low stock | A negative threshold returns `422`. | Covered |
| LOW-05 | Low stock | Inactive products are omitted from low-stock results. | Implemented behavior; add a focused test if an isolated fixture is available. |
| LOW-06 | Low stock | A non-integer threshold returns `422`. | Not covered by current tests |
| STOCK-01 | Stock update | A valid non-negative integer updates the product and is returned in the response. | Covered |
| STOCK-02 | Stock update | Setting stock to `0` succeeds; subsequent details and low-stock results reflect the new value. | Covered |
| STOCK-03 | Stock update | Negative, fractional, string, boolean, null, missing-field, and malformed JSON payloads return `422`. | Null value not covered |
| STOCK-04 | Stock update | Rejected update requests leave the product’s original stock unchanged. | Covered |
| STOCK-05 | Stock update | Updating an unavailable product ID returns `404` with `"Product not found"`. | Covered |
| STOCK-06 | Stock update | A non-integer product ID returns `422`. | Not covered by current tests |
| UI-01 | Frontend | Initial product load displays products; loading and request-failure feedback are understandable. | Manual check; no frontend test runner |
| UI-02 | Frontend | Search results update for matching, empty, and no-match terms; failures show an error. | Manual check; no frontend test runner |
| UI-03 | Frontend | Stock input accepts zero and valid whole numbers; rejects blank, negative, fractional, or unsafe integer values. | Manual check; no frontend test runner |
| UI-04 | Frontend | Successful stock update refreshes the displayed quantity and shows confirmation. | Manual check; no frontend test runner |
| UI-05 | Frontend | API failure shows an error and does not display a success message or stale optimistic quantity. | Manual check; no frontend test runner |
| UI-06 | Frontend | “Order more” accepts positive whole numbers, rejects zero/negative/fractional values, and reports the new quantity. | Manual check; no frontend test runner |
| UI-07 | Frontend | Submitting disables the relevant action while saving; empty search results and loading states render correctly. | Manual check; no frontend test runner |
| UI-08 | Frontend | The app does not update React state after unmount while a product request is pending. | Manual check until frontend automation exists |

For frontend manual checks, run both processes and use the browser at `http://localhost:5173`. The backend allows the `http://localhost:5173` CORS origin and listens at `http://127.0.0.1:8000` by default.

## Test isolation and data safety

- Keep backend tests focused on observable API status codes and JSON responses.
- Use the existing module-level `TestClient` pattern unless the test design requires a fixture.
- The service stores products in a module-level list. Any test that updates stock must capture the original value and restore it in a `finally` block so cleanup happens after assertion failures.
- Do not rely on one test having run before another. Each test should establish any state it needs and restore mutated state.
- Avoid running tests concurrently if they mutate the same in-memory products.
- For invalid-update tests, verify both the validation response and that the product’s stock remains unchanged.
- Keep any future inactive-product fixture isolated; do not append persistent test data to the shared product list without cleanup.

## Running checks

Run backend commands from `backend/`:

```powershell
python -m venv .venv
.venv\Scripts\activate
python -m pip install -r requirements.txt
python -m pytest
```

Run the backend test file or a focused test:

```powershell
python -m pytest tests/test_products.py
python -m pytest tests/test_products.py::test_search_products
```

Run the backend API locally in a separate terminal:

```powershell
python -m uvicorn app.main:app --reload
```

Run frontend checks from `frontend/`:

```powershell
npm install
npm run build
```

Run the development server for manual UI checks:

```powershell
npm run dev
```

The frontend package currently defines `dev`, `build`, and `preview` scripts only. It has no test, lint, or type-check script. Do not claim those checks ran unless the scripts or tooling are added and executed. The backend test suite is the current automated test suite.

## Recording test results

Maintain a run record in the pull request, issue, or project task tracker. Do not treat cached pytest metadata as current execution evidence. Record each test or clearly identified test group using this template:

| Run date/time | Test ID or command | Status | Actual result | Failure/reference | Owner / next action |
|---|---|---|---|---|---|
| YYYY-MM-DD HH:MM | `python -m pytest` | Pending | Not run | — | Assign runner |

Use these status definitions:

- **Pending**: not executed yet.
- **Passed**: executed and met its expected result.
- **Failed**: executed and did not meet its expected result.
- **Blocked**: could not be executed because of an environment, dependency, or access issue.
- **Not applicable**: explicitly out of current scope, with a reason.

For every failed test:

1. Record the test ID, exact command, failure output, and environment details.
2. Identify whether the failure is caused by the change, an existing defect, or the test environment.
3. Assign an owner and corrective action; do not silently skip, delete, or weaken the failing test.
4. Make the smallest appropriate correction.
5. Rerun the failed test, then the relevant regression tests and full backend suite.
6. Update the record with the rerun result and any remaining risk.

If a command cannot run, record it as **Blocked**, include the reason, and state what is needed to unblock it. Do not report an unexecuted check as passed.

## Regression and change checklist

For changes to product APIs or services:

- Run the full backend suite.
- Include success, validation, not-found, and boundary cases for changed behavior.
- Recheck listing, search, details, and low-stock responses when shared product data or service logic changes.
- Confirm mutations are visible in later reads and tests restore shared state.
- Review API response models and status codes for backward compatibility.

For frontend changes:

- Run `npm run build`.
- Manually check the affected user flows because no frontend test runner is currently configured.
- Confirm search, loading, empty-result, error, stock-update, and order-more behavior as applicable.
- Keep API URL construction in `frontend/src/api.js`; preserve URL encoding and meaningful error feedback.

In the final change report, list files changed, checks actually run, pass/fail/blocked counts, failure investigations and rerun results, and any pending checks. Document API or user-visible behavior changes in the existing project documentation when applicable.
