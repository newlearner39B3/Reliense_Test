# Reliance Digital – Store Operations Portal

A small starter repository for the Reliance Digital case study. It provides a product catalogue and inventory view that can be extended by a development team using an AI coding assistant.

## Technology stack
- Backend: Python 3.11+, FastAPI
- Frontend: React 18, Vite, JavaScript
- Tests: pytest

## Repository layout
```text
reliance-digital-store-portal/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── models.py
│   │   └── services/
│   │       └── product_service.py
│   ├── tests/
│   │   └── test_products.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── api.js
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
└── README.md
```

## Run the backend
```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```
API: http://127.0.0.1:8000\
API docs: http://127.0.0.1:8000/docs

## Run the frontend
In a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the URL printed by Vite (normally http://localhost:5173).

## Run backend tests
```bash
cd backend
pytest
```

## Automated code review

The `Automated Code Review` GitHub Actions workflow runs when a branch is
created, whenever commits are pushed to a branch, or when manually dispatched.
It invokes the repository's `Regression Code Reviewer` agent and publishes
its findings in the workflow run summary. The workflow grants the repository
token contents-read permission and does not commit or push changes.

The workflow uses the Actions `GITHUB_TOKEN` for Copilot requests. For an
organization-owned repository, an administrator must enable the Copilot CLI
policy and allow its use billed to the organization. GitHub Actions must also
be enabled for the repository.

## Current functionality
- List products
- View a product by ID
- Search products by name
- View low-stock products
- Update an existing product's stock quantity from the product list

## Update product stock
Use `PATCH /api/products/{product_id}/stock` with a JSON body containing a
non-negative integer `stock_quantity`, for example:
```json
{"stock_quantity": 8}
```
The response contains the updated product. Invalid quantities return HTTP 422,
and an unavailable product returns HTTP 404. The frontend displays validation
or request errors and refreshes the displayed quantity after a successful update.
The product list also lets employees order additional units; the entered amount
is added to the current stock, and the UI confirms the added units and new
available quantity.

## Case-study extension
The development team wants AI-assisted changes to follow consistent repository conventions, project-specific expectations, quality practices, and safe-change boundaries. Use this repository to inspect the existing application and establish a consistent approach before asking the coding assistant to implement a new feature.

Do not assume that every future project will use this technology stack. The practices you establish should be adaptable to other languages and frameworks.
