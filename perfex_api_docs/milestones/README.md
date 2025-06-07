## Milestones

### Milestones - Add New Milestone

```
POST yourdomain.com/api/milestones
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
| project\_id | String | Mandatory project id. |
| name | String | Mandatory Milestone Name. |
| due\_date | Date | Mandatory Milestone Due date. |
| description (optional) | String | Optional Milestone Description. |
| description\_visible\_to\_customer (optional) | String | Show description to customer. |
| milestone\_order (optional) | String | Optional Milestone Order. |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| status | String | Request status. |
| message | String | Milestone add successful. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | String | Request status. |
| message | String | Milestone add fail. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Milestones-PostMilestone-0_0_0-0)

```
HTTP/1.1 200 OK
{
  "status": true,
  "message": "Milestone add successful."
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Milestones-PostMilestone-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "Milestone add fail."
}
```

### Milestones - Delete a Milestone

```
DELETE yourdomain.com/api/delete/milestones/:id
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
| id | Number | Milestone unique ID. |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| status | String | Request status. |
| message | String | Milestone Delete Successful. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | String | Request status. |
| message | String | Milestone Delete Fail. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Milestones-DeleteMilestone-0_0_0-0)

```
HTTP/1.1 200 OK
{
  "status": true,
  "message": "Milestone Delete Successful."
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Milestones-DeleteMilestone-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "Milestone Delete Fail."
}
```

### Milestones - Request Milestones information

```
GET yourdomain.com/api/milestones/:id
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
| id | Number | Milestones unique ID. |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| Milestones | Object | information. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | No data were found. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Milestones-GetMilestones-0_0_0-0)

```
  HTTP/1.1 200 OK
{
    "id": "5",
    "name": "MIlestone A",
    "description": "",
    "description_visible_to_customer": "0",
    "due_date": "2019-09-30",
    "project_id": "2",
    "color": null,
    "milestone_order": "1",
    "datecreated": "2019-07-19",
    "total_tasks": "0",
    "total_finished_tasks": "0"
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Milestones-GetMilestones-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "No data were found"
}
```

### Milestones - Search Milestones Information

```
GET yourdomain.com/api/milestones/search/:keysearch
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
| Milestones | Object | information. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | No data were found. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Milestones-GetMilestoneSearch-0_0_0-0)

```
HTTP/1.1 200 OK
    {
      "id": "5",
      "name": "MIlestone A",
      "description": "",
      "description_visible_to_customer": "0",
      "due_date": "2019-09-30",
      "project_id": "2",
      "color": null,
      "milestone_order": "1",
      "datecreated": "2019-07-19",
      "total_tasks": "0",
      "total_finished_tasks": "0"
  }
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Milestones-GetMilestoneSearch-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "No data were found"
}
```

### Milestones - Update a Milestone

```
PUT yourdomain.com/api/milestones/:id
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
| project\_id | String | Mandatory project id. |
| name | String | Mandatory Milestone Name. |
| due\_date | Date | Mandatory Milestone Due date. |
| description (optional) | String | Optional Milestone Description. |
| description\_visible\_to\_customer (optional) | String | Show description to customer. |
| milestone\_order (optional) | String | Optional Milestone Order. |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| status | String | Request status. |
| message | String | Milestone Update Successful. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | String | Request status. |
| message | String | Milestone Update Fail. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Milestones-PutMilestone-0_0_0-0)

```
HTTP/1.1 200 OK
{
  "status": true,
  "message": "Milestone Update Successful."
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Milestones-PutMilestone-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "Milestone Update Fail."
}