# Copilot Instructions

## Repository overview

This is a small two-process product catalogue application:

- `backend/` is a Python 3.11+ FastAPI service with Pydantic models and an in-memory product repository.
- `frontend/` is a React 18 single-page app built with Vite.
- The React app calls the backend over HTTP; the backend and frontend run separately during development.

The backend is the source of truth for API contracts and product data. There is no database or external service integration in the current implementation.

## Commands

Run backend commands from `backend/`:

```powershell
python -m venv .venv
.venv\Scripts\activate
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload
```

The API listens at `http://127.0.0.1:8000`; Swagger UI is available at `http://127.0.0.1:8000/docs`.

Run the backend test suite:

```powershell
cd backend
python -m pytest
```

Run one backend test:

```powershell
cd backend
python -m pytest tests/test_products.py::test_search_products
```

Use `python -m pytest` rather than only `pytest` to ensure the backend directory is on the Python import path in this Windows environment.

Run frontend commands from `frontend/`:

```powershell
npm install
npm run dev
```

Vite normally serves the frontend at `http://localhost:5173`.

Frontend production build:

```powershell
npm run build
```

Preview the production build:

```powershell
npm run preview
```

There is currently no frontend test runner or lint script in `frontend/package.json`.

## Architecture and request flow

- `backend/app/main.py` creates the FastAPI app, configures CORS, and defines HTTP routes.
- `backend/app/models.py` defines the Pydantic `Product` response/model contract.
- `backend/app/services/product_service.py` owns the `_PRODUCTS` in-memory collection and list/search/filter operations.
- `backend/tests/test_products.py` exercises the API through FastAPI's `TestClient`.
- `frontend/src/main.jsx` mounts `App` with React's strict mode.
- `frontend/src/App.jsx` owns UI state and loads products whenever `searchTerm` changes.
- `frontend/src/api.js` is the HTTP boundary for the frontend and currently hardcodes the backend base URL to `http://127.0.0.1:8000`.

Typical product request flow:

1. `App.jsx` calls `fetchProducts(searchTerm)` from `api.js`.
2. `api.js` sends a URL-encoded `search` query to `/api/products`.
3. `main.py` passes the query to `product_service.list_products`.
4. Pydantic validates serialized products against `models.Product`.

Keep route definitions thin: parsing/query constraints and HTTP status handling belong in `main.py`; product selection and filtering belong in `product_service.py`.

## API conventions

- Product routes are prefixed with `/api/products`.
- List and low-stock responses use `response_model=list[Product]`.
- Missing product IDs raise `HTTPException(status_code=404, detail="Product not found")`.
- `threshold` in `/api/products/low-stock` is a non-negative integer and defaults to `5`.
- Search is case-insensitive and matches substrings in product names after trimming whitespace.
- Product prices are in INR and product stock values use `stock_quantity`.

## State and frontend conventions

- Product data is module-level and in-memory in `_PRODUCTS`; restart the backend to reset it.
- Preserve Pydantic validation constraints: `price` must be greater than zero and `stock_quantity` must be non-negative.
- Frontend search state lives in `App.jsx`; update it through the existing controlled input pattern.
- `api.js` is the only place for API endpoint construction. Preserve URL encoding for search terms.
- CORS is intentionally restricted to `http://localhost:5173` in the backend.
- React async loading state in `App.jsx` uses an `isMounted` guard to avoid updating state after unmount.

## Test conventions

- Backend tests use module-level `TestClient(app)` rather than a separate application fixture.
- Add tests beside `backend/tests/test_products.py` and address the public HTTP API, status codes, and JSON values.
- Test names should correspond to behavior rather than implementation details.
