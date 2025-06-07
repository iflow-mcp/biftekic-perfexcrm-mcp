/**
 * Type definitions for PerfexCRM Milestone entities
 */

export interface Milestone {
  id: string;
  name: string;
  description?: string;
  due_date: string;
  project_id: string;
  color?: string;
  milestone_order?: number;
  hide_from_customer?: '0' | '1';
  datecreated?: string;
  date_finished?: string;
}

export interface CreateMilestoneRequest {
  name: string;
  project_id: number;
  due_date: string;
  description?: string;
  color?: string;
  milestone_order?: number;
  hide_from_customer?: boolean;
}

export interface UpdateMilestoneRequest {
  milestone_id: number;
  name?: string;
  description?: string;
  due_date?: string;
  color?: string;
  milestone_order?: number;
  hide_from_customer?: boolean;
}

export interface ListMilestonesRequest {
  project_id?: number;
  limit?: number;
  offset?: number;
}

export interface SearchMilestonesRequest {
  search: string;
  project_id?: number;
}