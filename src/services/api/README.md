# API Services - Modular Structure

This directory contains the modular API service structure for the TransCell application.

## Directory Structure

```
api/
├── config.ts                    # API configuration and shared utilities
├── index.ts                     # Main entry point
├── user/                        # User and Authentication APIs
│   ├── index.ts
│   └── types.ts
└── settings/                    # Settings-related APIs
    ├── index.ts
    ├── hospital/               # Hospital management
    │   ├── index.ts
    │   └── types.ts
    └── salesExecutive/         # Sales Executive management
        ├── index.ts
        └── types.ts
```

## Usage

### Import the main API object:

```typescript
import { api } from '@/services/api';

// Using new modular structure (recommended)
await api.settings.hospital.list();
await api.settings.salesExecutive.create(data);
await api.auth.login(credentials);

// Using legacy flat structure (backward compatible)
await api.hospital.list();
await api.salesExecutive.create(data);
await api.login(credentials);
```

### Import specific modules:

```typescript
// Import specific API modules
import { hospitalApi, salesExecutiveApi } from '@/services/api';

await hospitalApi.list();
await salesExecutiveApi.create(data);
```

### Import types:

```typescript
import type { Hospital, SalesExecutive, LoginPayload } from '@/services/api';
```

## API Modules

### User API (`api.auth`)
- `login(payload)` - User authentication
- `user.getProfile()` - Get current user profile
- `user.updateProfile(data)` - Update user profile

### Hospital API (`api.settings.hospital`)
- `create(hospital)` - Create new hospital
- `list(params)` - List hospitals with pagination
- `get(id)` - Get single hospital by ID
- `update(id, data)` - Update hospital
- `delete(id)` - Soft delete hospital

### Sales Executive API (`api.settings.salesExecutive`)
- `create(executive)` - Create new sales executive
- `list(params)` - List sales executives with pagination
- `get(id)` - Get single sales executive by ID
- `update(id, data)` - Update sales executive
- `delete(id)` - Soft delete sales executive

## Configuration

API base URL is configured via environment variable:
```
VITE_API_BASE_URL=http://localhost:3001/api/v1/transcell/backend
```

## Error Handling

All API calls automatically handle errors and throw descriptive error messages:

```typescript
try {
  const hospitals = await api.settings.hospital.list();
} catch (error) {
  console.error(error.message); // User-friendly error message
}
```

## Authentication

Authentication tokens are automatically included in requests via the `apiCall` helper function in `config.ts`.
