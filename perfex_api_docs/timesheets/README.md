## Timesheets

### Timesheets - Add New Timesheet

```
POST yourdomain.com/api/timesheets/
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
| task\_id | Number | Task ID related to the timesheet. |
| start\_time | String | Start time in HH:MM:SS format. |
| end\_time | String | End time in HH:MM:SS format. |
| staff\_id | Number | Staff ID who is logging time. |
| hourly\_rate | Number | Hourly rate (e.g., 5.00). |
| note | String | Notes related to the timesheet. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Timesheets-Add_a_Timesheet-0_0_0-0)

```
HTTP/1.1 200 OK
{
  "status": true,
  "message": "Data Added Successfully"
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Timesheets-Add_a_Timesheet-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "Data not Added"
}
```

### Timesheets - Delete a Timesheet

```
DELETE yourdomain.com/api/timesheets/:id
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
| id | id | ID for data Deletion. |

#### Error 4xx

json

| Name | Description |
| --- | --- |
|  |  |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Timesheets-Delete_a_Timesheet-0_0_0-0)

```
HTTP/1.1 200 OK
 {
     "status": true,
     "message": "Delete Successful."
 }
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Timesheets-Delete_a_Timesheet-0_0_0-0)

```
   HTTP/1.1 404 Not Found
{
    "status": false,
    "message": "Delete Fail."
}
```

### Timesheets - Request Timesheet Information

```
GET yourdomain.com/api/timesheets/:id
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
| id | id | Data id ID. |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| Data | Object | Information |

#### Error 4xx

json

| Name | Description |
| --- | --- |
| DataNotFound | The id of the data was not found. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Timesheets-Request_Timesheet_Information-0_0_0-0)

```
HTTP/1.1 200 OK
[\
    {\
        "task_id": "2",\
        "start_time": "10:00:00",\
        "end_time": "12:00:00",\
        "staff_id ": "2",\
        "hourly_rate": "5.00",\
        "note": "testing note",\
    }\
]
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Timesheets-Request_Timesheet_Information-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
    "status": false,
    "message": "No data were found"
}
```

### Timesheets - Request all Timesheets

```
GET yourdomain.com/api/timesheets/
```

#### Header

json

| Field | Type | Description |
| --- | --- | --- |
| authtoken | String | Authentication token, generated from admin area |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| Data | Object | Information |

#### Error 4xx

json

| Name | Description |
| --- | --- |
| DataNotFound | The id of the data was not found. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Timesheets-Request_All_Timesheets-0_0_0-0)

```
HTTP/1.1 200 OK
[\
    {\
        "task_id": "2",\
        "start_time": "10:00:00",\
        "end_time": "12:00:00",\
        "staff_id ": "2",\
        "hourly_rate": "5.00",\
        "note": "testing note",\
    }\
]
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Timesheets-Request_All_Timesheets-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
    "status": false,
    "message": "No data were found"
}
```

### Timesheets - Update a Timesheet

```
PUT yourdomain.com/api/timesheets/:id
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
| id | id | ID for update data. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Timesheets-Update_a_Timesheet-0_0_0-0)

```
HTTP/1.1 200 OK
{
  "status": true,
  "message": "Data Update Successful."
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Timesheets-Update_a_Timesheet-0_0_0-0)

```
    HTTP/1.1 404 Not Found
 {
      "status": false,
      "message": "Data Not Acceptable OR Not Provided"
 }

{
   "status": false,
   "message": "Data Update Fail."
}
