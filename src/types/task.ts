export interface Task {
  id: string;
  name: string;
  description?: string;
  status: string;
  priority: string;
  startdate?: string;
  duedate?: string;
  dateadded?: string;
  datefinished?: string;
  addedfrom?: string;
  is_added_from_contact?: string;
  is_public?: string;
  billable?: string;
  billed?: string;
  invoice_id?: string;
  hourly_rate?: string;
  milestone_id?: string;
  kanban_order?: string;
  milestone_order?: string;
  visible_to_customer?: string;
  deadline_notified?: string;
  created_from?: string;
  is_recurring_from?: string;
  cycles?: string;
  total_cycles?: string;
  recurring_type?: string;
  repeat_every?: string;
  recurring?: string;
  is_cycled?: string;
  recurring_from?: string;
  custom_recurring?: string;
  last_recurring_date?: string;
  rel_id: string;
  rel_type: string;
  is_child?: string;
  parent_task_id?: string;
  project?: {
    id: string;
    name: string;
    status: string;
  };
  assignees?: TaskAssignee[];
  followers?: TaskFollower[];
  timesheets?: TaskTimesheet[];
  attachments?: TaskAttachment[];
  tags?: string;
  checklist_items?: TaskChecklistItem[];
  comments?: TaskComment[];
  [key: string]: any; // For custom fields and additional properties
}

export interface TaskAssignee {
  id: string;
  taskid: string;
  staffid: string;
  assignedfrom: string;
  assigned_date: string;
  staff: {
    staffid: string;
    firstname: string;
    lastname: string;
    email: string;
  };
}

export interface TaskFollower {
  id: string;
  taskid: string;
  staffid: string;
  dateadded: string;
  staff: {
    staffid: string;
    firstname: string;
    lastname: string;
    email: string;
  };
}

export interface TaskTimesheet {
  id: string;
  task_id: string;
  staff_id: string;
  start_time: string;
  end_time: string;
  hourly_rate: string;
  note?: string;
  billable: string;
  billed: string;
  invoice_id?: string;
  created: string;
}

export interface TaskAttachment {
  id: string;
  rel_id: string;
  rel_type: string;
  file_name: string;
  filetype: string;
  visible_to_customer: string;
  attachment_key: string;
  external: string;
  external_link?: string;
  thumbnail_link?: string;
  staffid: string;
  contact_id: string;
  task_comment_id: string;
  dateadded: string;
}

export interface TaskChecklistItem {
  id: string;
  taskid: string;
  description: string;
  finished: string;
  dateadded: string;
  addedfrom: string;
  finished_from?: string;
  datefinished?: string;
  list_order: string;
}

export interface TaskComment {
  id: string;
  content: string;
  taskid: string;
  staffid: string;
  contact_id: string;
  file_name?: string;
  file_mime_type?: string;
  dateadded: string;
}

export interface CreateTaskRequest {
  name: string;
  rel_id: string;
  rel_type: string;
  description?: string;
  priority?: string;
  startdate?: string;
  duedate?: string;
  assignees?: string[] | number[];
  followers?: string[] | number[];
  milestone_id?: string;
  is_public?: string;
  billable?: string;
  hourly_rate?: string;
  tags?: string;
  visible_to_customer?: string;
  recurring?: string;
  repeat_every?: string;
  recurring_type?: string;
  cycles?: string;
  custom_recurring?: string;
  custom_fields?: Record<string, any>;
}

export interface UpdateTaskRequest extends Partial<CreateTaskRequest> {
  status?: string;
  // All fields are optional for updates except potentially the ID which is in the URL
}

export interface TaskListResponse {
  status: boolean;
  data?: Task[];
  message?: string;
}

export interface TaskResponse {
  status: boolean;
  data?: Task;
  message?: string;
}