# PerfexCRM MCP Server - Architecture Plan

## Executive Summary

This document outlines the comprehensive architectural design for a Model Context Protocol (MCP) server that provides seamless integration between Roo Code and PerfexCRM systems. The server will expose 31 tools across 6 entity types, enabling full CRUD operations and advanced search capabilities.

## System Overview

```mermaid
graph TB
    A[Roo Code] --> B[PerfexCRM MCP Server]
    
    B --> C[Configuration Manager]
    B --> D[HTTP Client Layer]
    B --> E[Tool Registry]
    B --> F[Error Handler]
    B --> G[Response Formatter]
    
    C --> H[Environment Variables<br/>PERFEX_API_BASE_URL<br/>PERFEX_API_TOKEN]
    
    D --> I[Axios HTTP Client<br/>+ Auth Headers<br/>+ Error Handling]
    
    E --> J[Customer Tools<br/>6 operations]
    E --> K[Project Tools<br/>6 operations]
    E --> L[Milestone Tools<br/>6 operations]
    E --> M[Task Tools<br/>6 operations]
    E --> N[Contact Tools<br/>6 operations]
    E --> O[Custom Field Tools<br/>3 operations]
    
    J --> P[list_customers<br/>get_customer<br/>create_customer<br/>update_customer<br/>delete_customer<br/>search_customers]
    
    K --> Q[list_projects<br/>get_project<br/>create_project<br/>update_project<br/>delete_project<br/>search_projects]
    
    L --> R[list_milestones<br/>get_milestone<br/>create_milestone<br/>update_milestone<br/>delete_milestone<br/>search_milestones]
    
    M --> S[list_tasks<br/>get_task<br/>create_task<br/>update_task<br/>delete_task<br/>search_tasks]
    
    N --> T[list_contacts<br/>get_contact<br/>create_contact<br/>update_contact<br/>delete_contact<br/>search_contacts]
    
    O --> U[get_custom_fields<br/>get_custom_field_values<br/>update_custom_fields]
    
    I --> V[PerfexCRM REST API<br/>yourdomain.com/api/]
```

## Core Architecture Components

### 1. Configuration Manager
**Purpose**: Centralized configuration and credential management

**Responsibilities**:
- Environment variable loading and validation
- API endpoint configuration
- Authentication token management
- Timeout and retry settings

**Configuration Schema**:
```typescript
interface PerfexConfig {
  baseUrl: string;          // PERFEX_API_BASE_URL
  authToken: string;        // PERFEX_API_TOKEN
  timeout: number;          // PERFEX_API_TIMEOUT (default: 30000)
  retryAttempts: number;    // PERFEX_API_RETRY_ATTEMPTS (default: 3)
}
```

### 2. HTTP Client Layer
**Purpose**: Standardized HTTP communication with PerfexCRM API

**Features**:
- Automatic authtoken header injection
- Request/response logging
- Retry logic with exponential backoff
- Error normalization and mapping
- Multipart-form data handling for POST/PUT operations

**Implementation Details**:
```typescript
class PerfexHttpClient {
  private axiosInstance: AxiosInstance;
  
  async get<T>(endpoint: string): Promise<T>
  async post<T>(endpoint: string, data: any): Promise<T>
  async put<T>(endpoint: string, data: any): Promise<T>
  async delete<T>(endpoint: string): Promise<T>
}
```

### 3. Tool Registry
**Purpose**: Modular organization and registration of MCP tools

**Structure**:
- Entity-specific tool groups
- Consistent naming convention: `perfex_[action]_[entity]`
- Standardized input/output schemas
- Type-safe parameter validation

### 4. Error Handler
**Purpose**: Comprehensive error management and user-friendly messaging

**Error Types**:
- Network connectivity errors
- Authentication failures
- Validation errors
- Not found errors
- Rate limiting responses

### 5. Response Formatter
**Purpose**: Consistent data formatting across all tools

**Features**:
- JSON response standardization
- Error message normalization
- Custom field integration
- Relationship data handling

## Complete Tool Specification

### Customer Management Tools (6 tools)

#### 1. `perfex_list_customers`
- **Method**: GET `/api/customers`
- **Description**: Retrieve all customers
- **Parameters**: None
- **Response**: Array of customer objects

#### 2. `perfex_get_customer`
- **Method**: GET `/api/customers/:id`
- **Description**: Get specific customer by ID
- **Parameters**: `id` (required)
- **Response**: Customer object with full details

#### 3. `perfex_create_customer`
- **Method**: POST `/api/customers`
- **Description**: Create new customer
- **Parameters**: 
  - `company` (required) - Company name
  - `vat`, `phonenumber`, `website` (optional)
  - Address fields (billing/shipping)
- **Response**: Success confirmation

#### 4. `perfex_update_customer`
- **Method**: PUT `/api/customers/:id`
- **Description**: Update existing customer
- **Parameters**: `id` (required) + customer fields
- **Response**: Success confirmation

#### 5. `perfex_delete_customer`
- **Method**: DELETE `/api/delete/customers/:id`
- **Description**: Delete customer
- **Parameters**: `id` (required)
- **Response**: Success confirmation

#### 6. `perfex_search_customers`
- **Method**: GET `/api/customers/search/:keysearch`
- **Description**: Search customers by keyword
- **Parameters**: `keysearch` (required)
- **Response**: Array of matching customers

### Project Management Tools (6 tools)

#### 1. `perfex_list_projects`
- **Method**: GET `/api/projects`
- **Description**: Retrieve all projects
- **Parameters**: None
- **Response**: Array of project objects

#### 2. `perfex_get_project`
- **Method**: GET `/api/projects/:id`
- **Description**: Get specific project by ID
- **Parameters**: `id` (required)
- **Response**: Project object with members and settings

#### 3. `perfex_create_project`
- **Method**: POST `/api/projects`
- **Description**: Create new project
- **Parameters**:
  - `name`, `customer_id`, `billing_type`, `start_date`, `status` (required)
  - `deadline`, `description`, `members`, `estimated_hours` (optional)
- **Response**: Success confirmation

#### 4. `perfex_update_project`
- **Method**: PUT `/api/projects/:id`
- **Description**: Update existing project
- **Parameters**: `id` (required) + project fields
- **Response**: Success confirmation

#### 5. `perfex_delete_project`
- **Method**: DELETE `/api/delete/projects/:id`
- **Description**: Delete project
- **Parameters**: `id` (required)
- **Response**: Success confirmation

#### 6. `perfex_search_projects`
- **Method**: GET `/api/projects/search/:keysearch`
- **Description**: Search projects by keyword
- **Parameters**: `keysearch` (required)
- **Response**: Array of matching projects

### Task Management Tools (6 tools)

#### 1. `perfex_list_tasks`
- **Method**: GET `/api/tasks`
- **Description**: Retrieve all tasks
- **Parameters**: None
- **Response**: Array of task objects

#### 2. `perfex_get_task`
- **Method**: GET `/api/tasks/:id`
- **Description**: Get specific task by ID
- **Parameters**: `id` (required)
- **Response**: Task object with assignees and details

#### 3. `perfex_create_task`
- **Method**: POST `/api/tasks`
- **Description**: Create new task
- **Parameters**:
  - `name`, `priority`, `startdate`, `rel_type`, `rel_id` (required)
  - `duedate`, `description`, `assignees` (optional)
- **Response**: Success confirmation

#### 4. `perfex_update_task`
- **Method**: PUT `/api/tasks/:id`
- **Description**: Update existing task
- **Parameters**: `id` (required) + task fields
- **Response**: Success confirmation

#### 5. `perfex_delete_task`
- **Method**: DELETE `/api/delete/tasks/:id`
- **Description**: Delete task
- **Parameters**: `id` (required)
- **Response**: Success confirmation

#### 6. `perfex_search_tasks`
- **Method**: GET `/api/tasks/search/:keysearch`
- **Description**: Search tasks by keyword
- **Parameters**: `keysearch` (required)
- **Response**: Array of matching tasks

### Milestone Management Tools (6 tools)

#### 1. `perfex_list_milestones`
- **Method**: GET `/api/milestones`
- **Description**: Retrieve all milestones
- **Parameters**: None
- **Response**: Array of milestone objects

#### 2. `perfex_get_milestone`
- **Method**: GET `/api/milestones/:id`
- **Description**: Get specific milestone by ID
- **Parameters**: `id` (required)
- **Response**: Milestone object with project details

#### 3. `perfex_create_milestone`
- **Method**: POST `/api/milestones`
- **Description**: Create new milestone
- **Parameters**:
  - `project_id`, `name`, `due_date` (required)
  - `description`, `description_visible_to_customer`, `milestone_order` (optional)
- **Response**: Success confirmation

#### 4. `perfex_update_milestone`
- **Method**: PUT `/api/milestones/:id`
- **Description**: Update existing milestone
- **Parameters**: `id` (required) + milestone fields
- **Response**: Success confirmation

#### 5. `perfex_delete_milestone`
- **Method**: DELETE `/api/delete/milestones/:id`
- **Description**: Delete milestone
- **Parameters**: `id` (required)
- **Response**: Success confirmation

#### 6. `perfex_search_milestones`
- **Method**: GET `/api/milestones/search/:keysearch`
- **Description**: Search milestones by keyword
- **Parameters**: `keysearch` (required)
- **Response**: Array of matching milestones

### Contact Management Tools (6 tools)

#### 1. `perfex_list_contacts`
- **Method**: GET `/api/contacts/:customer_id`
- **Description**: List all contacts for a customer
- **Parameters**: `customer_id` (required)
- **Response**: Array of contact objects

#### 2. `perfex_get_contact`
- **Method**: GET `/api/contacts/:customer_id/:contact_id`
- **Description**: Get specific contact
- **Parameters**: `customer_id`, `contact_id` (required)
- **Response**: Contact object with permissions

#### 3. `perfex_create_contact`
- **Method**: POST `/api/contacts`
- **Description**: Create new contact
- **Parameters**:
  - `customer_id`, `firstname`, `lastname`, `email` (required)
  - `title`, `phonenumber`, `permissions`, email preferences (optional)
- **Response**: Success confirmation

#### 4. `perfex_update_contact`
- **Method**: PUT `/api/contacts/:id`
- **Description**: Update existing contact
- **Parameters**: `id` (required) + contact fields
- **Response**: Success confirmation

#### 5. `perfex_delete_contact`
- **Method**: DELETE `/api/delete/contacts/:id`
- **Description**: Delete contact
- **Parameters**: `id` (required)
- **Response**: Success confirmation

#### 6. `perfex_search_contacts`
- **Method**: GET `/api/contacts/search/:keysearch`
- **Description**: Search contacts by keyword
- **Parameters**: `keysearch` (required)
- **Response**: Array of matching contacts

### Custom Field Tools (3 tools)

#### 1. `perfex_get_custom_fields`
- **Method**: GET `/api/custom_fields/:entity_type`
- **Description**: Get custom field definitions for entity type
- **Parameters**: `entity_type` (required) - One of: Customers, Projects, Tasks, etc.
- **Response**: Array of custom field definitions

#### 2. `perfex_get_custom_field_values`
- **Method**: GET `/api/custom_fields/:entity_type/:id`
- **Description**: Get custom field values for specific entity
- **Parameters**: `entity_type`, `id` (required)
- **Response**: Array of custom field values

#### 3. `perfex_update_custom_fields`
- **Method**: POST/PUT via entity endpoints
- **Description**: Update custom field values
- **Parameters**: Entity-specific with `custom_fields[entity][field_id]` format
- **Response**: Success confirmation

## Implementation Plan

### Phase 1: Foundation (Week 1)
**Deliverables**:
- Project setup with TypeScript and MCP SDK
- Configuration manager with environment variable support
- HTTP client with authentication and basic error handling
- Customer tools (6 operations)
- Basic testing framework

**Acceptance Criteria**:
- All customer operations functional
- Environment-based configuration working
- Basic error handling implemented
- Unit tests covering core functionality

### Phase 2: Core Entities (Week 2)
**Deliverables**:
- Project management tools (6 operations)
- Task management tools (6 operations)
- Enhanced error handling and validation
- Integration tests with real PerfexCRM instance

**Acceptance Criteria**:
- Full project and task lifecycle management
- Proper relationship handling (projects ↔ customers, tasks ↔ projects)
- Comprehensive error scenarios covered

### Phase 3: Extended Functionality (Week 3)
**Deliverables**:
- Milestone management tools (6 operations)
- Contact management tools (6 operations)
- Advanced search capabilities
- Performance optimizations

**Acceptance Criteria**:
- Complete milestone and contact management
- All search functions operational
- Response time under 2 seconds for typical operations

### Phase 4: Advanced Features (Week 4)
**Deliverables**:
- Custom field management tools (3 operations)
- Response caching layer
- Rate limiting and connection pooling
- Comprehensive documentation

**Acceptance Criteria**:
- Full custom field support across all entity types
- Performance improvements through caching
- Production-ready error handling

### Phase 5: Polish and Testing (Week 5)
**Deliverables**:
- End-to-end integration testing
- Performance benchmarking
- Security audit and hardening
- User documentation and examples

**Acceptance Criteria**:
- All 31 tools fully functional
- Performance benchmarks met
- Security review completed
- Documentation comprehensive

## Technology Stack

### Core Technologies
- **Runtime**: Node.js 18+
- **Language**: TypeScript 5+
- **HTTP Client**: Axios
- **MCP Protocol**: @modelcontextprotocol/sdk-typescript
- **Testing**: Jest
- **Documentation**: JSDoc + Markdown

### Development Tools
- **Linting**: ESLint + Prettier
- **Type Checking**: TypeScript compiler
- **Build**: tsc or esbuild
- **CI/CD**: GitHub Actions
- **Package Management**: npm

## Security Considerations

### Authentication Security
- API tokens stored in environment variables only
- No hardcoded credentials in source code
- Token validation before API calls
- Secure token transmission via HTTPS

### Data Security
- Input validation on all parameters
- SQL injection prevention through parameterized queries
- XSS prevention through output encoding
- Rate limiting to prevent abuse

### Network Security
- HTTPS-only communication
- Certificate validation
- Connection timeout management
- Retry logic to handle transient failures

## Monitoring and Observability

### Logging Strategy
- Structured logging with JSON format
- Request/response logging (excluding sensitive data)
- Error logging with stack traces
- Performance metrics logging

### Health Checks
- API connectivity verification
- Authentication token validation
- Response time monitoring
- Error rate tracking

### Alerting
- Authentication failures
- Extended downtime
- High error rates
- Performance degradation

## Testing Strategy

### Unit Testing
- Individual tool function testing
- HTTP client method testing
- Configuration management testing
- Error handling scenario testing

### Integration Testing
- End-to-end workflow testing
- Real PerfexCRM API integration
- Cross-entity relationship testing
- Performance testing under load

### Manual Testing
- Tool functionality verification
- Error message clarity
- Documentation accuracy
- User experience validation

## Deployment and Operations

### Environment Requirements
- Node.js 18+ runtime
- Network access to PerfexCRM installation
- Environment variable configuration capability
- MCP-compatible client application

### Configuration Management
```bash
PERFEX_API_BASE_URL=https://yourdomain.com/api
PERFEX_API_TOKEN=your_auth_token_here
PERFEX_API_TIMEOUT=30000
PERFEX_API_RETRY_ATTEMPTS=3
```

### Scaling Considerations
- Stateless server design for horizontal scaling
- Connection pooling for database efficiency
- Response caching for frequently accessed data
- Rate limiting for API protection

## Risk Mitigation

### Technical Risks
- **API Changes**: Version the integration, monitor PerfexCRM updates
- **Performance**: Implement caching and connection pooling
- **Authentication**: Secure token management, rotation procedures

### Operational Risks
- **Downtime**: Implement retry logic and graceful degradation
- **Data Loss**: Read-only operations prioritized, backup verification
- **Security**: Regular security audits, dependency updates

### Business Risks
- **Scope Creep**: Phased delivery approach, clear MVP definition
- **Resource Constraints**: Modular architecture allows incremental development
- **User Adoption**: Comprehensive documentation and examples

## Success Metrics

### Technical Metrics
- 99.9% uptime for API operations
- <2 second response time for typical operations
- <1% error rate across all tools
- 100% test coverage for core functionality

### Business Metrics
- Developer onboarding time <30 minutes
- Complete CRM workflow automation capability
- Reduction in manual CRM operations
- Increased development productivity

### Quality Metrics
- Zero security vulnerabilities in production
- Comprehensive documentation coverage
- User satisfaction score >4.5/5
- Community contribution and adoption

This architecture plan provides a comprehensive roadmap for building a robust, scalable, and secure PerfexCRM MCP server that will significantly enhance developer productivity and CRM integration capabilities.