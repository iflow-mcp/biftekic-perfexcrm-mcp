# Project Tools Documentation

Complete documentation for all project management tools in the PerfexCRM MCP server.

## Tools Overview

| Tool | Description | Method | Endpoint |
|------|-------------|---------|----------|
| `perfex_list_projects` | Get all projects | GET | `/projects` |
| `perfex_get_project` | Get project by ID | GET | `/projects/{id}` |
| `perfex_create_project` | Create new project | POST | `/projects` |
| `perfex_search_projects` | Search projects | GET | `/projects/search/{keyword}` |
| `perfex_update_project` | Update project | PUT | `/projects/{id}` |
| `perfex_delete_project` | Delete project | DELETE | `/delete/projects/{id}` |

---

## perfex_list_projects

Retrieve all projects with optional filtering.

### Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `status` | string | No | Filter by project status (1=Not Started, 2=In Progress, 3=On Hold, 4=Cancelled, 5=Finished) |
| `customer_id` | number | No | Filter by customer ID |
| `limit` | number | No | Maximum number of projects to return (default: 100) |
| `offset` | number | No | Number of projects to skip (default: 0) |

### Example Usage

```
List all projects
```

```
List active projects for customer 5
```

### Response

```json
{
  "success": true,
  "data": [
    {
      "id": "1",
      "name": "Website Redesign",
      "description": "Complete website overhaul with modern design",
      "clientid": "5",
      "billing_type": "2",
      "status": "2",
      "start_date": "2024-03-01",
      "deadline": "2024-06-30",
      "project_created": "2024-02-15 09:00:00",
      "project_cost": "15000.00"
    }
  ],
  "message": "Projects retrieved successfully"
}
```

---

## perfex_get_project

Retrieve a specific project by ID.

### Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `project_id` | number | Yes | The ID of the project to retrieve |

### Example Usage

```
Get project with ID 42
```

### Response

```json
{
  "success": true,
  "data": {
    "id": "42",
    "name": "E-commerce Platform",
    "description": "Custom e-commerce solution with inventory management",
    "clientid": "8",
    "billing_type": "1",
    "status": "2",
    "start_date": "2024-04-01",
    "deadline": "2024-08-31",
    "project_created": "2024-03-20 11:30:00",
    "project_cost": "25000.00"
  },
  "message": "Project retrieved successfully"
}
```

---

## perfex_create_project

Create a new project record.

### Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `name` | string | Yes | Project name |
| `customer_id` | number | Yes | Customer ID (clientid) |
| `description` | string | No | Project description |
| `billing_type` | string | No | Billing type (1=Fixed Rate, 2=Project Hours, 3=Task Hours) |
| `status` | string | No | Project status (1=Not Started, 2=In Progress, 3=On Hold, 4=Cancelled, 5=Finished) |
| `start_date` | string | No | Start date (YYYY-MM-DD format) |
| `deadline` | string | No | Deadline (YYYY-MM-DD format) |
| `project_cost` | number | No | Project cost/budget |
| `project_rate_per_hour` | number | No | Hourly rate for time-based billing |

### Example Usage

```
Create a new project for customer ID 5 called "Mobile App Development"
```

### Request Example

```json
{
  "name": "Mobile App Development",
  "customer_id": 5,
  "description": "Native iOS and Android mobile application",
  "billing_type": "2",
  "status": "1",
  "start_date": "2024-07-01",
  "deadline": "2024-12-31",
  "project_cost": 30000
}
```

### Response

```json
{
  "success": true,
  "data": {
    "id": "43",
    "name": "Mobile App Development",
    "clientid": "5",
    "status": "1",
    "project_created": "2024-06-06 12:00:00"
  },
  "message": "Project created successfully"
}
```

---

## perfex_search_projects

Search projects by keyword across project name and description.

### Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `search` | string | Yes | Search keyword |

### Example Usage

```
Search for projects containing "website"
```

### Response

```json
{
  "success": true,
  "data": [
    {
      "id": "1",
      "name": "Website Redesign",
      "description": "Complete website overhaul with modern design",
      "clientid": "5",
      "status": "2"
    },
    {
      "id": "12",
      "name": "Corporate Website",
      "description": "New corporate website with CMS",
      "clientid": "3",
      "status": "1"
    }
  ],
  "message": "Search completed successfully"
}
```

---

## perfex_update_project

Update an existing project record.

### Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `project_id` | number | Yes | The ID of the project to update |
| `name` | string | No | Project name |
| `description` | string | No | Project description |
| `billing_type` | string | No | Billing type |
| `status` | string | No | Project status |
| `start_date` | string | No | Start date (YYYY-MM-DD format) |
| `deadline` | string | No | Deadline (YYYY-MM-DD format) |
| `project_cost` | number | No | Project cost/budget |

### Example Usage

```
Update project 42 status to completed
```

### Request Example

```json
{
  "project_id": 42,
  "status": "5",
  "deadline": "2024-07-31"
}
```

### Response

```json
{
  "success": true,
  "data": {
    "id": "42",
    "name": "E-commerce Platform",
    "status": "5",
    "deadline": "2024-07-31"
  },
  "message": "Project updated successfully"
}
```

---

## perfex_delete_project

Delete a project record permanently.

### Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `project_id` | number | Yes | The ID of the project to delete |

### Example Usage

```
Delete project with ID 42
```

### Response

```json
{
  "success": true,
  "data": null,
  "message": "Project deleted successfully"
}
```

## Project Status Reference

| Status | Description |
|--------|-------------|
| 1 | Not Started |
| 2 | In Progress |
| 3 | On Hold |
| 4 | Cancelled |
| 5 | Finished |

## Billing Type Reference

| Type | Description |
|------|-------------|
| 1 | Fixed Rate |
| 2 | Project Hours |
| 3 | Task Hours |

## Error Handling

All project tools handle common error scenarios:

### Authentication Errors
```json
{
  "success": false,
  "error": "Authentication failed",
  "details": "Invalid API token"
}
```

### Validation Errors
```json
{
  "success": false,
  "error": "Validation failed",
  "details": "Project name and customer_id are required"
}
```

### Not Found Errors
```json
{
  "success": false,
  "error": "Project not found",
  "details": "Project with ID 999 does not exist"
}
```

### Customer Validation Errors
```json
{
  "success": false,
  "error": "Invalid customer",
  "details": "Customer with ID 999 does not exist"
}
```