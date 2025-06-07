export interface Project {
  id: string;
  name: string;
  description?: string;
  status: string;
  clientid: string;
  billing_type: string;
  start_date: string;
  deadline?: string;
  project_created?: string;
  date_finished?: string;
  progress?: string;
  progress_from_tasks?: string;
  project_cost?: string;
  project_rate_per_hour?: string;
  estimated_hours?: string;
  addedfrom?: string;
  contact_notification?: string;
  notify_contacts?: string[];
  members?: ProjectMember[];
  settings?: ProjectSettings;
  tags?: string;
  send_project_created_email?: string;
  [key: string]: any; // For custom fields and additional properties
}

export interface ProjectMember {
  id: string;
  project_id: string;
  staff_id: string;
  firstname: string;
  lastname: string;
}

export interface ProjectSettings {
  available_features?: {
    project_overview?: string;
    project_tasks?: string;
    project_timesheets?: string;
    project_milestones?: string;
    project_files?: string;
    project_discussions?: string;
    project_gantt?: string;
    project_tickets?: string;
    project_invoices?: string;
    project_estimates?: string;
    project_expenses?: string;
    project_credit_notes?: string;
    project_subscriptions?: string;
    project_notes?: string;
    project_activity?: string;
  };
  view_tasks?: string;
  create_tasks?: string;
  edit_tasks?: string;
  comment_on_tasks?: string;
  view_task_comments?: string;
  view_task_attachments?: string;
  view_task_checklist_items?: string;
  upload_on_tasks?: string;
  view_task_total_logged_time?: string;
  view_finance_overview?: string;
  upload_files?: string;
  open_discussions?: string;
  view_milestones?: string;
  view_gantt?: string;
  view_timesheets?: string;
  view_activity_log?: string;
  view_team_members?: string;
  hide_tasks_on_main_table?: string;
}

export interface CreateProjectRequest {
  name: string;
  customer_id: string;
  billing_type: string;
  start_date: string;
  status: string;
  project_cost?: string;
  estimated_hours?: string;
  project_rate_per_hour?: string;
  members?: string[] | number[];
  deadline?: string;
  tags?: string;
  description?: string;
  send_project_created_email?: string;
  custom_fields?: Record<string, any>;
}

export interface UpdateProjectRequest extends Partial<CreateProjectRequest> {
  // All fields are optional for updates except potentially the ID which is in the URL
}

export interface ProjectListResponse {
  status: boolean;
  data?: Project[];
  message?: string;
}

export interface ProjectResponse {
  status: boolean;
  data?: Project;
  message?: string;
}