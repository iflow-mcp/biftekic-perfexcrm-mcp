## Calendar Events

### Calendar\_Events - Create a new Calendar Event

```
POST yourdomain.com/api/calendar/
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
| title | String | Required event title. |
| description | String | Optional event description. |
| start | Date | Required event start date. |
| reminder\_before\_type | String | Required value of reminder before type. |
| reminder\_before | Number | Required value of reminder before. |
| color | String | Optional event color. |
| userid | Number | Required user id. |
| isstartnotified | Number | Required isstartnotified status. |
| public | Number | Required public status. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Calendar_Events-PostCalendarEvent-0_0_0-0)

```
HTTP/1.1 200 OK
 {
     "status": true,
     "message": "Data Added Successfully"
 }
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Calendar_Events-PostCalendarEvent-0_0_0-0)

```
   HTTP/1.1 404 Not Found
{
    "status": false,
    "message": "Data Creation Failed"
}
```

### Calendar\_Events - Delete a Calendar Event

```
DELETE yourdomain.com/api/calendar/:id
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
| ID | Number | ID for data deletion. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Calendar_Events-DeleteCalendarEvent-0_3_0-0)

```
HTTP/1.1 200 OK
{
  "status": true,
  "message": "Data Deleted Successfully"
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Calendar_Events-DeleteCalendarEvent-0_3_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "Data Delete Fail"
}
```

### Calendar\_Events - Get All Calendar Events

```
GET yourdomain.com/api/calendar/
```

#### Header

json

| Field | Type | Description |
| --- | --- | --- |
| authtoken | String | Authentication token, generated from admin area |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Calendar_Events-GetCalendarEvents-0_0_0-0)

```
HTTP/1.1 200 OK
[\
    {\
        "eventid": "1",\
        "title": "Hello",\
        "description": "test",\
        "userid": "1",\
        "start": "2023-12-12 07:00:00",\
        "end": 2023-12-12 07:00:00,\
        "public": "1",\
        "color": "#03a9f4",\
        "isstartnotified": "0",\
        "reminder_before": "30",\
        "reminder_before_type": "minutes"\
    },\
    {\
        "eventid": "2",\
        "title": "Hello2",\
        "description": "test2",\
        "userid": "2",\
        "start": "2022-12-12 07:00:00",\
        "end": 2022-12-12 07:00:00,\
        "public": "0",\
        "color": "#03a9f4",\
        "isstartnotified": "0",\
        "reminder_before": "3",\
        "reminder_before_type": "hours"\
    }\
]
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Calendar_Events-GetCalendarEvents-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
    "status": false,
    "message": "No data were found"
}
```

### Calendar\_Events - Request Specific Event Information

```
GET yourdomain.com/api/calendar/:id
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
| id | id | Event data by id. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Calendar_Events-GetCalendarEvent-0_0_0-0)

```
HTTP/1.1 200 OK
[\
    {\
        "eventid": "1",\
        "title": "Hello",\
        "description": "test",\
        "userid": "1",\
        "start": "2023-12-12 07:00:00",\
        "end": 2023-12-12 07:00:00,\
        "public": "1",\
        "color": "#03a9f4",\
        "isstartnotified": "0",\
        "reminder_before": "30",\
        "reminder_before_type": "minutes"\
    }\
]
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Calendar_Events-GetCalendarEvent-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
    "status": false,
    "message": "No data were found"
}
```

### Calendar\_Events - Update a Calendar Event

```
PUT yourdomain.com/api/calendar/:id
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
| unique | id | ID for update data. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Calendar_Events-UpdateCalendarEvent-0_0_0-0)

```
HTTP/1.1 200 OK
{
  "status": true,
  "message": "Data Update Successful."
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Calendar_Events-UpdateCalendarEvent-0_0_0-0)

```
   HTTP/1.1 404 Not Found
{
     "status": false,
     "message": "Data Update Fail"
}
