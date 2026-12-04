Reliance Digital Store Operations Portal
Project Overview
This repository contains the Store Operations Portal used by Reliance Digital retail stores.

Business capabilities include:

Product catalogue management
Inventory management
Low stock monitoring
Sales tracking
Order processing
Customer complaint tracking
Store performance reporting
Development Principles

Before implementing any change:

Understand existing functionality.
Reuse existing architecture whenever possible.
Avoid introducing duplicate business logic.
Follow repository structure.
Preserve backward compatibility.
Coding Standards
Frontend
Use existing UI components.
Follow established folder structure.
Use meaningful component names.
Keep components reusable.
Backend
Follow service-controller-repository pattern.
No business logic in controllers.
Validate all inputs.
Use centralized exception handling.
Security
Never expose API keys.
Never hardcode credentials.
Validate all user inputs.
Sanitize request payloads.
Implement authorization checks.
Testing
Every feature must include:

Unit tests
Validation tests
Negative test cases
Regression testing
Documentation
Every enhancement must update:

API documentation
Technical documentation
Implementation notes
Pull Request Requirements
Provide:

Business requirement
Technical solution
Impact analysis
Test evidence
Security considerations