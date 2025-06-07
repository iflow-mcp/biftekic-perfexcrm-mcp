# Milestone Tools Documentation

The Milestone Tools provide comprehensive project milestone management capabilities in PerfexCRM. These tools enable you to create, track, and manage project milestones, ensuring proper project timeline management and progress tracking.

## Overview

Milestone management is crucial for project success, providing:

- Project timeline visualization and tracking
- Progress measurement and reporting
- Task organization and dependency management
- Deadline monitoring and alerts
- Client communication and transparency

---

## Available Tools (6 total)

### 1. `perfex_list_milestones`

**Description**: Retrieve all milestones with optional filtering by project, status, or date range.

**Parameters**:
- `project_id` (optional): Filter milestones for a specific project
- `limit` (optional): Number of milestones to return (default: 50)
- `offset` (optional): Number of milestones to skip (default: 0)
- `status` (optional): Filter by milestone status ('incomplete', 'complete')
- `date_from` (optional): Filter milestones from date (YYYY-MM-DD)
- `date_to` (optional): Filter milestones to date (YYYY-MM-DD)

**Example Usage**:
```
"List all milestones for project ID 123"
"Show incomplete milestones due this month"
"List the first 10 milestones ordered by due date"
```

**Response Structure**:
```json
{
  "success": true,
  "data": [
    {
      "id": "1",
      "name": "Design Phase Completion",
      "description": "Complete all design mockups and wireframes",
      "due_date": "2024-02-15",
      "project_id": "123",
      "project_name": "Website Redesign",
      "milestone_order": "1",
      "color": "#28a745",
      "datecreated": "2024-01-01 10:00:00",
      "status": "incomplete",
      "progress_percentage": 75,
      "linked_tasks": 5,
      "completed_tasks": 3
    }
  ],
  "total": 15,
  "limit": 50,
  "offset": 0
}
```

---

### 2. `perfex_get_milestone`

**Description**: Retrieve detailed information for a specific milestone including linked tasks and progress.

**Parameters**:
- `milestone_id` (required): The milestone ID to retrieve

**Example Usage**:
```
"Get milestone ID 456 with all details"
"Show me the Design Phase milestone details"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "id": "456",
    "name": "Design Phase Completion",
    "description": "Complete all design mockups, wireframes, and get client approval",
    "due_date": "2024-02-15",
    "project_id": "123",
    "project_name": "Website Redesign",
    "customer_id": "789",
    "customer_name": "TechCorp Solutions",
    "milestone_order": "1",
    "color": "#28a745",
    "datecreated": "2024-01-01 10:00:00",
    "status": "incomplete",
    "progress_percentage": 75,
    "tasks": [
      {
        "id": "101",
        "name": "Create wireframes",
        "status": "complete",
        "assigned_to": "John Doe",
        "due_date": "2024-02-05"
      },
      {
        "id": "102", 
        "name": "Design mockups",
        "status": "in_progress",
        "assigned_to": "Jane Smith",
        "due_date": "2024-02-10"
      }
    ],
    "dependencies": [
      {
        "milestone_id": "455",
        "milestone_name": "Requirements Gathering",
        "type": "predecessor"
      }
    ],
    "attachments": [],
    "comments": []
  }
}
```

---

### 3. `perfex_create_milestone`

**Description**: Create a new milestone for a project with automatic task scheduling support.

**Parameters**:
- `project_id` (required): The project ID to create the milestone for
- `name` (required): Milestone name
- `description` (optional): Detailed milestone description
- `due_date` (required): Milestone due date (YYYY-MM-DD)
- `milestone_order` (optional): Display order within project
- `color` (optional): Hex color code for visual representation
- `tasks` (optional): Array of tasks to create and link to this milestone

**Example Usage**:
```
"Create a milestone 'Testing Phase' for project ID 123 due on March 15th"
"Add milestone 'Client Review' with description 'Final client review and approval' to project Website Redesign"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "milestone_id": "789",
    "name": "Testing Phase",
    "description": "Complete all testing including unit, integration, and user acceptance testing",
    "due_date": "2024-03-15",
    "project_id": "123",
    "milestone_order": "3",
    "color": "#007bff",
    "status": "incomplete",
    "created_tasks": [
      {
        "task_id": "201",
        "name": "Unit Testing",
        "due_date": "2024-03-05"
      },
      {
        "task_id": "202",
        "name": "Integration Testing", 
        "due_date": "2024-03-10"
      }
    ]
  },
  "message": "Milestone created successfully"
}
```

---

### 4. `perfex_update_milestone`

**Description**: Update milestone details, progress, or status.

**Parameters**:
- `milestone_id` (required): The milestone ID to update
- `name` (optional): Updated milestone name
- `description` (optional): Updated description
- `due_date` (optional): Updated due date (YYYY-MM-DD)
- `milestone_order` (optional): Updated display order
- `color` (optional): Updated color
- `status` (optional): Updated status ('incomplete', 'complete')

**Example Usage**:
```
"Update milestone ID 456 due date to March 20th"
"Mark milestone 'Design Phase' as complete"
"Change the color of milestone Testing Phase to red"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "milestone_id": "456",
    "updated_fields": {
      "due_date": "2024-03-20",
      "status": "complete",
      "date_completed": "2024-03-18 14:30:00"
    },
    "progress_percentage": 100,
    "impact": {
      "project_progress_updated": true,
      "dependent_milestones": 2,
      "notifications_sent": 3
    }
  },
  "message": "Milestone updated successfully"
}
```

---

### 5. `perfex_delete_milestone`

**Description**: Delete a milestone with task reassignment handling.

**Parameters**:
- `milestone_id` (required): The milestone ID to delete
- `reassign_tasks_to` (optional): Milestone ID to reassign linked tasks to
- `delete_linked_tasks` (optional): Whether to delete linked tasks (default: false)

**Example Usage**:
```
"Delete milestone ID 789"
"Remove milestone Testing Phase and reassign its tasks to milestone ID 456"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "milestone_id": "789",
    "deleted": true,
    "tasks_reassigned": 5,
    "reassigned_to": "456",
    "project_timeline_updated": true
  },
  "message": "Milestone deleted successfully and tasks reassigned"
}
```

---

### 6. `perfex_search_milestones`

**Description**: Search milestones across projects using keywords and filters.

**Parameters**:
- `search` (required): Search keyword or phrase
- `project_id` (optional): Limit search to specific project
- `customer_id` (optional): Limit search to specific customer
- `status` (optional): Filter by status
- `limit` (optional): Maximum number of results (default: 50)

**Example Usage**:
```
"Search for milestones containing 'design'"
"Find all milestones due this week"
"Search for incomplete milestones in project Website Redesign"
```

**Response Structure**:
```json
{
  "success": true,
  "data": [
    {
      "id": "123",
      "name": "Design Phase Completion",
      "description": "Complete all design mockups and wireframes",
      "due_date": "2024-02-15",
      "project_id": "456",
      "project_name": "Website Redesign",
      "customer_name": "TechCorp Solutions",
      "status": "incomplete",
      "progress_percentage": 75,
      "relevance_score": 0.92,
      "days_until_due": 5
    }
  ],
  "total_matches": 8,
  "search_term": "design"
}
```

---

## Common Use Cases

### 1. **Project Planning Workflow**
```
1. "Create milestone 'Requirements Gathering' for project ID 123 due on February 1st"
2. "Add milestone 'Design Phase' for the same project due on February 15th"
3. "Create milestone 'Development Phase' due on March 15th"
4. "Add final milestone 'Testing and Deployment' due on March 30th"
```

### 2. **Progress Tracking and Reporting**
```
1. "List all milestones for project Website Redesign"
2. "Get detailed progress for milestone Design Phase"
3. "Show all overdue milestones across all projects"
4. "Update milestone Development Phase to 60% complete"
```

### 3. **Timeline Management**
```
1. "Search for all milestones due this month"
2. "Update milestone Testing Phase due date to April 15th"
3. "Mark milestone Requirements Gathering as complete"
4. "Check dependencies for milestone Deployment"
```

### 4. **Milestone Optimization**
```
1. "List all incomplete milestones"
2. "Find milestones with overdue tasks"
3. "Reassign tasks from deleted milestone to milestone ID 456"
4. "Update milestone order for better project flow"
```

---

## Best Practices

### Timeline Planning
- **Realistic Deadlines**: Set achievable due dates based on team capacity and dependencies
- **Buffer Time**: Include buffer time for unexpected issues or scope changes
- **Sequential Dependencies**: Organize milestones in logical sequence with clear dependencies
- **Regular Reviews**: Periodically review and adjust milestone dates based on progress

### Progress Tracking
- **Granular Tasks**: Break milestones into smaller, manageable tasks for better tracking
- **Regular Updates**: Update milestone progress frequently for accurate project visibility
- **Status Management**: Use clear status indicators (incomplete, in_progress, complete)
- **Percentage Tracking**: Maintain accurate progress percentages based on completed tasks

### Communication and Visibility
- **Clear Naming**: Use descriptive milestone names that clearly indicate the deliverable
- **Detailed Descriptions**: Include comprehensive descriptions of milestone deliverables
- **Color Coding**: Use consistent color schemes for different milestone types or priorities
- **Client Visibility**: Ensure client-facing milestones are clearly communicated

### Task Integration
- **Task Linking**: Properly link related tasks to milestones for better organization
- **Dependency Mapping**: Document dependencies between milestones and tasks
- **Resource Allocation**: Consider resource availability when scheduling milestone tasks
- **Completion Criteria**: Define clear completion criteria for each milestone

---

## Advanced Features

### Milestone Dependencies
```typescript
// Example: Setting up milestone dependencies
const designMilestone = await perfex_create_milestone({
  project_id: "123",
  name: "Design Phase",
  due_date: "2024-02-15",
  dependencies: [
    {
      milestone_id: "122", // Requirements milestone
      type: "predecessor"
    }
  ]
});
```

### Automated Task Creation
```typescript
// Example: Creating milestone with associated tasks
const testingMilestone = await perfex_create_milestone({
  project_id: "123",
  name: "Testing Phase",
  due_date: "2024-03-15",
  tasks: [
    {
      name: "Unit Testing",
      due_date: "2024-03-05",
      assigned_to: "developer@company.com"
    },
    {
      name: "Integration Testing",
      due_date: "2024-03-10", 
      assigned_to: "qa@company.com"
    },
    {
      name: "User Acceptance Testing",
      due_date: "2024-03-14",
      assigned_to: "client@customer.com"
    }
  ]
});
```

### Progress Analytics
```typescript
// Example: Analyzing milestone progress across projects
const allMilestones = await perfex_list_milestones({
  limit: 1000
});

const analytics = {
  total_milestones: allMilestones.data.length,
  completed: allMilestones.data.filter(m => m.status === 'complete').length,
  overdue: allMilestones.data.filter(m => 
    m.status === 'incomplete' && 
    new Date(m.due_date) < new Date()
  ).length,
  average_progress: allMilestones.data.reduce((sum, m) => 
    sum + m.progress_percentage, 0
  ) / allMilestones.data.length
};
```

---

## Error Handling

### Common Errors

**Invalid Project ID**
```json
{
  "success": false,
  "error": "Project not found",
  "error_code": "PROJECT_NOT_FOUND", 
  "details": "Project with ID 999 does not exist"
}
```

**Invalid Due Date**
```json
{
  "success": false,
  "error": "Invalid due date",
  "error_code": "INVALID_DATE",
  "details": "Due date cannot be in the past"
}
```

**Circular Dependency**
```json
{
  "success": false,
  "error": "Circular dependency detected",
  "error_code": "CIRCULAR_DEPENDENCY",
  "details": "Milestone cannot depend on itself or create circular dependencies"
}
```

**Milestone Order Conflict**
```json
{
  "success": false,
  "error": "Milestone order conflict",
  "error_code": "ORDER_CONFLICT",
  "details": "Milestone order 2 already exists in this project"
}
```

---

## Integration Examples

### Project Timeline Visualization
```typescript
// Create complete project timeline with milestones
const projectTimeline = async (projectId: string) => {
  const milestones = await perfex_list_milestones({
    project_id: projectId
  });
  
  // Sort by due date and milestone order
  const sortedMilestones = milestones.data.sort((a, b) => {
    return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
  });
  
  return {
    project_id: projectId,
    timeline: sortedMilestones,
    total_duration: calculateProjectDuration(sortedMilestones),
    progress: calculateOverallProgress(sortedMilestones)
  };
};
```

### Milestone Completion Workflow
```typescript
// Complete milestone and trigger next phase
const completeMilestone = async (milestoneId: string) => {
  // 1. Mark milestone as complete
  await perfex_update_milestone({
    milestone_id: milestoneId,
    status: "complete"
  });
  
  // 2. Get milestone details
  const milestone = await perfex_get_milestone({
    milestone_id: milestoneId
  });
  
  // 3. Update project progress
  await updateProjectProgress(milestone.data.project_id);
  
  // 4. Notify stakeholders
  await notifyMilestoneCompletion(milestone.data);
  
  // 5. Check for dependent milestones
  await checkDependentMilestones(milestoneId);
};
```

### Milestone Health Check
```typescript
// Monitor milestone health across all projects
const milestoneHealthCheck = async () => {
  const allMilestones = await perfex_list_milestones({
    limit: 1000
  });
  
  const healthReport = {
    overdue: [],
    at_risk: [], // Due within 3 days with low progress
    healthy: []
  };
  
  const today = new Date();
  
  allMilestones.data.forEach(milestone => {
    const dueDate = new Date(milestone.due_date);
    const daysUntilDue = Math.ceil(
      (dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    );
    
    if (milestone.status === 'incomplete' && daysUntilDue < 0) {
      healthReport.overdue.push(milestone);
    } else if (daysUntilDue <= 3 && milestone.progress_percentage < 70) {
      healthReport.at_risk.push(milestone);
    } else {
      healthReport.healthy.push(milestone);
    }
  });
  
  return healthReport;
};
```

---

This comprehensive milestone management system provides all the tools needed for effective project timeline management, ensuring projects stay on track and stakeholders remain informed about progress and deadlines.