# Task Tools Documentation

Complete documentation for all task management tools in the PerfexCRM MCP server.

## Tools Overview

| Tool | Description | Method | Endpoint |
|------|-------------|---------|----------|
| `perfex_list_tasks` | Get all tasks | GET | `/tasks` |
| `perfex_get_task` | Get task by ID | GET | `/tasks/{id}` |
| `perfex_create_task` | Create new task | POST | `/tasks` |
| `perfex_search_tasks` | Search tasks | GET | `/tasks/search/{keyword}` |
| `perfex_update_task` | Update task | PUT | `/tasks/{id}` |
| `perfex_delete_task` | Delete task | DELETE | `/delete/tasks/{id}` |

---

## perfex_list_tasks

Retrieve all tasks with optional filtering.

### Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `status` | string | No | Filter by task status (1=Not Started, 2=In Progress, 3=Testing, 4=Awaiting Feedback, 5=Complete) |
| `project_id` | number | No | Filter by project ID |
| `assigned` | number | No | Filter by assigned staff member ID |
| `limit` | number | No | Maximum number of tasks to return (default: 100) |
| `offset` | number | No | Number of tasks to skip (default: 0) |

### Example Usage

```
List all tasks
```

```
List pending tasks for project 10
```

### Response

```json
{
  "success": true,
  "data": [
    {
      "id": "1",
      "name": "Design homepage mockup",
      "description": "Create wireframes and visual mockups for homepage",
      "priority": "2",
      "status": "2",
      "startdate": "2024-03-01",
      "duedate": "2024-03-15",
      "rel_type": "project",
      "rel_id": "10",
      "assigned": "3",
      "datecreated": "2024-02-28 14:30:00"
    }
  ],
  "message": "Tasks retrieved successfully"
}
```

---

## perfex_get_task

Retrieve a specific task by ID.

### Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `task_id` | number | Yes | The ID of the task to retrieve |

### Example Usage

```
Get task with ID 15
```

### Response

```json
{
  "success": true,
  "data": {
    "id": "15",
    "name": "Database optimization",
    "description": "Optimize database queries for better performance",
    "priority": "1",
    "status": "2",
    "startdate": "2024-04-01",
    "duedate": "2024-04-10",
    "rel_type": "project",
    "rel_id": "5",
    "assigned": "2",
    "datecreated": "2024-03-25 10:15:00"
  },
  "message": "Task retrieved successfully"
}
```

---

## perfex_create_task

Create a new task record.

### Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `name` | string | Yes | Task name |
| `description` | string | No | Task description |
| `priority` | string | No | Task priority (1=Low, 2=Medium, 3=High, 4=Urgent) |
| `status` | string | No | Task status (1=Not Started, 2=In Progress, 3=Testing, 4=Awaiting Feedback, 5=Complete) |
| `startdate` | string | No | Start date (YYYY-MM-DD format) |
| `duedate` | string | No | Due date (YYYY-MM-DD format) |
| `assigned` | number | No | Assigned staff member ID |
| `rel_type` | string | No | Relation type ("project", "customer", "invoice", etc.) |
| `rel_id` | number | No | Related entity ID |

### Example Usage

```
Create a task called 'Review contract' for project ID 10
```

### Request Example

```json
{
  "name": "Review contract",
  "description": "Review and approve client contract terms",
  "priority": "2",
  "status": "1",
  "startdate": "2024-06-10",
  "duedate": "2024-06-15",
  "rel_type": "project",
  "rel_id": 10,
  "assigned": 5
}
```

### Response

```json
{
  "success": true,
  "data": {
    "id": "16",
    "name": "Review contract",
    "status": "1",
    "rel_type": "project",
    "rel_id": "10",
    "datecreated": "2024-06-06 12:00:00"
  },
  "message": "Task created successfully"
}
```

---

## perfex_search_tasks

Search tasks by keyword across task name and description.

### Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `search` | string | Yes | Search keyword |

### Example Usage

```
Search for tasks containing "design"
```

### Response

```json
{
  "success": true,
  "data": [
    {
      "id": "1",
      "name": "Design homepage mockup",
      "description": "Create wireframes and visual mockups for homepage",
      "priority": "2",
      "status": "2"
    },
    {
      "id": "8",
      "name": "UI Design Review",
      "description": "Review and approve final UI designs",
      "priority": "1",
      "status": "1"
    }
  ],
  "message": "Search completed successfully"
}
```

---

## perfex_update_task

Update an existing task record.

### Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `task_id` | number | Yes | The ID of the task to update |
| `name` | string | No | Task name |
| `description` | string | No | Task description |
| `priority` | string | No | Task priority |
| `status` | string | No | Task status |
| `startdate` | string | No | Start date (YYYY-MM-DD format) |
| `duedate` | string | No | Due date (YYYY-MM-DD format) |
| `assigned` | number | No | Assigned staff member ID |

### Example Usage

```
Update task ID 15 to completed status
```

### Request Example

```json
{
  "task_id": 15,
  "status": "5",
  "priority": "1"
}
```

### Response

```json
{
  "success": true,
  "data": {
    "id": "15",
    "name": "Database optimization",
    "status": "5",
    "priority": "1"
  },
  "message": "Task updated successfully"
}
```

---

## perfex_delete_task

Delete a task record permanently.

### Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `task_id` | number | Yes | The ID of the task to delete |

### Example Usage

```
Delete task with ID 15
```

### Response

```json
{
  "success": true,
  "data": null,
  "message": "Task deleted successfully"
}
```

## Task Status Reference

| Status | Description |
|--------|-------------|
| 1 | Not Started |
| 2 | In Progress |
| 3 | Testing |
| 4 | Awaiting Feedback |
| 5 | Complete |

## Task Priority Reference

| Priority | Description |
|----------|-------------|
| 1 | Low |
| 2 | Medium |
| 3 | High |
| 4 | Urgent |

## Relation Types

Tasks can be related to various entities:

| rel_type | Description |
|----------|-------------|
| project | Related to a project |
| customer | Related to a customer |
| invoice | Related to an invoice |
| estimate | Related to an estimate |
| contract | Related to a contract |
| expense | Related to an expense |
| lead | Related to a lead |
| proposal | Related to a proposal |

## Error Handling

All task tools handle common error scenarios:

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
  "details": "Task name is required"
}
```

### Not Found Errors
```json
{
  "success": false,
  "error": "Task not found",
  "details": "Task with ID 999 does not exist"
}
```

### Relation Validation Errors
```json
{
  "success": false,
  "error": "Invalid relation",
  "details": "Project with ID 999 does not exist"
}
```

### Assignment Validation Errors
```json
{
  "success": false,
  "error": "Invalid assignment",
  "details": "Staff member with ID 999 does not exist"
}
```