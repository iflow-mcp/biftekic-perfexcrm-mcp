## Projects

### Projects - Add New Project

```
POST yourdomain.com/api/projects
```

#### Header

json

| Field | Type | Description |
| --- | --- | --- |
| authtoken | String | Authentication token, generated from admin area |

#### Parameter

json

| Field | Type | Description |
| --- | --- | --- |
| name | String | Mandatory Project Name. |
| customer\_id | String | Mandatory Customer ID. |
| billing\_type | String | Mandatory Billing Type. |
| start\_date | Date | Mandatory Start Date. |
| status | String | Mandatory Status. |
| project\_cost (optional) | String | Optional Project Cost. |
| estimated\_hours (optional) | String | Optional Estimated Hours. |
| project\_rate\_per\_hour (optional) | String | Optional Project Rate Per Hour. |
| members (optional) | String | Optional Members. |
| deadline (optional) | Date | Optional Deadline. |
| tags (optional) | String | Optional Tags. |
| description (optional) | String | Optional Description. |
| send\_project\_created\_email (optional) | String | Optional Send Project Created Email. |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| status | String | Request status. |
| message | String | Project add successful. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | String | Request status. |
| message | String | Project add fail. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Projects-PostProject-0_0_0-0)

```
HTTP/1.1 200 OK
{
  "status": true,
  "message": "Project add successful."
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Projects-PostProject-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "Project add fail."
}
```

### Projects - Delete a Project

```
DELETE yourdomain.com/api/delete/projects/:id
```

#### Header

json

| Field | Type | Description |
| --- | --- | --- |
| authtoken | String | Authentication token, generated from admin area |

#### Parameter

json

| Field | Type | Description |
| --- | --- | --- |
| id | Number | Project unique ID. |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| status | String | Request status. |
| message | String | Project Delete Successful. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | String | Request status. |
| message | String | Project Delete Fail. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Projects-DeleteProject-0_0_0-0)

```
HTTP/1.1 200 OK
{
  "status": true,
  "message": "Project Delete Successful."
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Projects-DeleteProject-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "Project Delete Fail."
}
```

### Projects - Request Projects information

```
GET yourdomain.com/api/projects/:id
```

#### Header

json

| Field | Type | Description |
| --- | --- | --- |
| authtoken | String | Authentication token, generated from admin area |

#### Parameter

json

| Field | Type | Description |
| --- | --- | --- |
| id | Number | Projects unique ID. |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| Projects | Object | information. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | No data were found. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Projects-GetProjects-0_0_0-0)

```
HTTP/1.1 200 OK
{
    "id": "1",
    "name": "Project A",
    "description": "Project A Description",
    "status": "2",
    "clientid": "1",
    "billing_type": "1",
    "start_date": "2019-07-19",
    "deadline": "2019-08-30",
    "project_created": "2019-07-19",
    "date_finished": null,
    "progress": "0",
    "progress_from_tasks": "1",
    "project_cost": "1000.00",
    "project_rate_per_hour": "10.00",
    "estimated_hours": "100.00",
    "addedfrom": "1",
    "contact_notification": "0",
    "notify_contacts": null,
    "company": "Themesic Interactive",
    "vat": null,
    "phonenumber": null,
    "country": "0",
    "city": null,
    "zip": null,
    "state": null,
    "address": null,
    "website": null,
    "datecreated": "2019-07-19 10:57:23",
    "active": "1",
    "leadid": null,
    "billing_street": null,
    "billing_city": null,
    "billing_state": null,
    "billing_zip": null,
    "billing_country": "0",
    "shipping_street": null,
    "shipping_city": null,
    "shipping_state": null,
    "shipping_zip": null,
    "shipping_country": "0",
    "longitude": null,
    "latitude": null,
    "default_language": null,
    "default_currency": "0",
    "show_primary_contact": "0",
    "stripe_id": null,
    "registration_confirmed": "1",
    "tblprojects": {
        "id": "1",
        "name": "Project A",
        "description": "Project A Description",
        "status": "2",
        "clientid": "1",
        "billing_type": "1",
        "start_date": "2019-07-19",
        "deadline": "2019-08-30",
        "project_created": "2019-07-19",
        "date_finished": null,
        "progress": "0",
        "progress_from_tasks": "1",
        "project_cost": "1000.00",
        "project_rate_per_hour": "10.00",
        "estimated_hours": "100.00",
        "addedfrom": "1",
        "contact_notification": "0",
        "notify_contacts": null
    },
    "settings": {
        "available_features": {
            "project_overview": "1",
            "project_tasks": "1",
            "project_timesheets": "1",
            "project_milestones": "1",
            "project_files": "1",
            "project_discussions": "1",
            "project_gantt": "1",
            "project_tickets": "1",
            "project_invoices": "1",
            "project_estimates": "1",
            "project_expenses": "1",
            "project_credit_notes": "1",
            "project_subscriptions": "1",
            "project_notes": "1",
            "project_activity": "1"
        },
        "view_tasks": "1",
        "create_tasks": "0",
        "edit_tasks": "0",
        "comment_on_tasks": "1",
        "view_task_comments": "1",
        "view_task_attachments": "1",
        "view_task_checklist_items": "1",
        "upload_on_tasks": "0",
        "view_task_total_logged_time": "1",
        "view_finance_overview": "1",
        "upload_files": "0",
        "open_discussions": "0",
        "view_milestones": "1",
        "view_gantt": "1",
        "view_timesheets": "1",
        "view_activity_log": "1",
        "view_team_members": "1",
        "hide_tasks_on_main_table": "0"
    },
    "members": [
        {
            "id": "1",
            "project_id": "1",
            "staff_id": "1",
            "firstname": "John",
            "lastname": "Doe"
        }
    ]
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Projects-GetProjects-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "No data were found"
}
```

### Projects - Search Projects Information

```
GET yourdomain.com/api/projects/search/:keysearch
```

#### Header

json

| Field | Type | Description |
| --- | --- | --- |
| authtoken | String | Authentication token, generated from admin area |

#### Parameter

json

| Field | Type | Description |
| --- | --- | --- |
| keysearch | String | Search Keywords. |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| Projects | Object | information. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | No data were found. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Projects-GetProjectSearch-0_0_0-0)

```
HTTP/1.1 200 OK
    {
      "id": "1",
      "name": "Project A",
      "description": "Project A Description",
      "status": "2",
      "clientid": "1",
      "billing_type": "1",
      "start_date": "2019-07-19",
      "deadline": "2019-08-30",
      "project_created": "2019-07-19",
      "date_finished": null,
      "progress": "0",
      "progress_from_tasks": "1",
      "project_cost": "1000.00",
      "project_rate_per_hour": "10.00",
      "estimated_hours": "100.00",
      "addedfrom": "1",
      "contact_notification": "0",
      "notify_contacts": null,
      "company": "Themesic Interactive",
      "vat": null,
      "phonenumber": null,
      "country": "0",
      "city": null,
      "zip": null,
      "state": null,
      "address": null,
      "website": null,
      "datecreated": "2019-07-19 10:57:23",
      "active": "1",
      "leadid": null,
      "billing_street": null,
      "billing_city": null,
      "billing_state": null,
      "billing_zip": null,
      "billing_country": "0",
      "shipping_street": null,
      "shipping_city": null,
      "shipping_state": null,
      "shipping_zip": null,
      "shipping_country": "0",
      "longitude": null,
      "latitude": null,
      "default_language": null,
      "default_currency": "0",
      "show_primary_contact": "0",
      "stripe_id": null,
      "registration_confirmed": "1",
      "tblprojects": {
          "id": "1",
          "name": "Project A",
          "description": "Project A Description",
          "status": "2",
          "clientid": "1",
          "billing_type": "1",
          "start_date": "2019-07-19",
          "deadline": "2019-08-30",
          "project_created": "2019-07-19",
          "date_finished": null,
          "progress": "0",
          "progress_from_tasks": "1",
          "project_cost": "1000.00",
          "project_rate_per_hour": "10.00",
          "estimated_hours": "100.00",
          "addedfrom": "1",
          "contact_notification": "0",
          "notify_contacts": null
      },
      "settings": {
          "available_features": {
              "project_overview": "1",
              "project_tasks": "1",
              "project_timesheets": "1",
              "project_milestones": "1",
              "project_files": "1",
              "project_discussions": "1",
              "project_gantt": "1",
              "project_tickets": "1",
              "project_invoices": "1",
              "project_estimates": "1",
              "project_expenses": "1",
              "project_credit_notes": "1",
              "project_subscriptions": "1",
              "project_notes": "1",
              "project_activity": "1"
          },
          "view_tasks": "1",
          "create_tasks": "0",
          "edit_tasks": "0",
          "comment_on_tasks": "1",
          "view_task_comments": "1",
          "view_task_attachments": "1",
          "view_task_checklist_items": "1",
          "upload_on_tasks": "0",
          "view_task_total_logged_time": "1",
          "view_finance_overview": "1",
          "upload_files": "0",
          "open_discussions": "0",
          "view_milestones": "1",
          "view_gantt": "1",
          "view_timesheets": "1",
          "view_activity_log": "1",
          "view_team_members": "1",
          "hide_tasks_on_main_table": "0"
      },
      "members": [
          {
              "id": "1",
              "project_id": "1",
              "staff_id": "1",
              "firstname": "John",
              "lastname": "Doe"
          }
      ]
  }
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Projects-GetProjectSearch-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "No data were found"
}
```

### Projects - Update a Project

```
PUT yourdomain.com/api/projects/:id
```

#### Header

json

| Field | Type | Description |
| --- | --- | --- |
| authtoken | String | Authentication token, generated from admin area |

#### Parameter

json

| Field | Type | Description |
| --- | --- | --- |
| name | String | Mandatory Project Name. |
| customer\_id | String | Mandatory Customer ID. |
| billing\_type | String | Mandatory Billing Type. |
| start\_date | Date | Mandatory Start Date. |
| status | String | Mandatory Status. |
| project\_cost (optional) | String | Optional Project Cost. |
| estimated\_hours (optional) | String | Optional Estimated Hours. |
| project\_rate\_per\_hour (optional) | String | Optional Project Rate Per Hour. |
| members (optional) | String | Optional Members. |
| deadline (optional) | Date | Optional Deadline. |
| tags (optional) | String | Optional Tags. |
| description (optional) | String | Optional Description. |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| status | String | Request status. |
| message | String | Project Update Successful. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | String | Request status. |
| message | String | Project Update Fail. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Projects-PutProject-0_0_0-0)

```
HTTP/1.1 200 OK
{
  "status": true,
  "message": "Project Update Successful."
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Projects-PutProject-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "Project Update Fail."
}