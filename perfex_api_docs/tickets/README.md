## Tickets

### Tickets - Add New Ticket

```
POST yourdomain.com/api/tickets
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
| subject | String | Mandatory Ticket Subject. |
| department | String | Mandatory Ticket Department. |
| priority | String | Mandatory Ticket Priority. |
| message | String | Mandatory Ticket Message. |
| contactid (optional) | String | Optional Contact ID. |
| userid (optional) | String | Optional User ID. |
| name (optional) | String | Optional Name. |
| email (optional) | String | Optional Email. |
| service (optional) | String | Optional Service. |
| project\_id (optional) | String | Optional Project ID. |
| assigned (optional) | String | Optional Assigned. |
| custom\_fields (optional) | Array | Optional Custom Fields. |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| status | String | Request status. |
| message | String | Ticket add successful. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | String | Request status. |
| message | String | Ticket add fail. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Tickets-PostTicket-0_0_0-0)

```
HTTP/1.1 200 OK
{
  "status": true,
  "message": "Ticket add successful."
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Tickets-PostTicket-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "Ticket add fail."
}
```

### Tickets - Delete a Ticket

```
DELETE yourdomain.com/api/delete/tickets/:id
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
| id | Number | Ticket unique ID. |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| status | String | Request status. |
| message | String | Ticket Delete Successful. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | String | Request status. |
| message | String | Ticket Delete Fail. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Tickets-DeleteTicket-0_0_0-0)

```
HTTP/1.1 200 OK
{
  "status": true,
  "message": "Ticket Delete Successful."
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Tickets-DeleteTicket-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "Ticket Delete Fail."
}
```

### Tickets - Request Tickets information

```
GET yourdomain.com/api/tickets/:id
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
| id | Number | Tickets unique ID. |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| Tickets | Object | information. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | No data were found. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Tickets-GetTickets-0_0_0-0)

```
HTTP/1.1 200 OK
{
    "ticketid": "1",
    "ticketkey": "TICKET-KEY",
    "userid": "1",
    "contactid": "1",
    "email": "info@themesic.com",
    "name": "Themesic Interactive",
    "department": "1",
    "priority": "1",
    "status": "1",
    "service": "1",
    "subject": "Ticket A",
    "message": "Ticket A Message",
    "adminreplying": "0",
    "date": "2019-07-19 11:11:45",
    "project_id": "0",
    "lastreply": null,
    "clientread": "0",
    "adminread": "0",
    "assigned": "1",
    "staff_id_replying": null,
    "cc": null,
    "department_name": "Support",
    "status_name": "Open",
    "priority_name": "Low",
    "service_name": "Service A",
    "replies": [],
    "attachments": []
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Tickets-GetTickets-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "No data were found"
}
```

### Tickets - Search Tickets Information

```
GET yourdomain.com/api/tickets/search/:keysearch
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
| Tickets | Object | information. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | No data were found. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Tickets-GetTicketSearch-0_0_0-0)

```
HTTP/1.1 200 OK
    {
      "ticketid": "1",
      "ticketkey": "TICKET-KEY",
      "userid": "1",
      "contactid": "1",
      "email": "info@themesic.com",
      "name": "Themesic Interactive",
      "department": "1",
      "priority": "1",
      "status": "1",
      "service": "1",
      "subject": "Ticket A",
      "message": "Ticket A Message",
      "adminreplying": "0",
      "date": "2019-07-19 11:11:45",
      "project_id": "0",
      "lastreply": null,
      "clientread": "0",
      "adminread": "0",
      "assigned": "1",
      "staff_id_replying": null,
      "cc": null,
      "department_name": "Support",
      "status_name": "Open",
      "priority_name": "Low",
      "service_name": "Service A",
      "replies": [],
      "attachments": []
  }
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Tickets-GetTicketSearch-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "No data were found"
}
```

### Tickets - Update a Ticket

```
PUT yourdomain.com/api/tickets/:id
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
| subject | String | Mandatory Ticket Subject. |
| department | String | Mandatory Ticket Department. |
| priority | String | Mandatory Ticket Priority. |
| message | String | Mandatory Ticket Message. |
| contactid (optional) | String | Optional Contact ID. |
| userid (optional) | String | Optional User ID. |
| name (optional) | String | Optional Name. |
| email (optional) | String | Optional Email. |
| service (optional) | String | Optional Service. |
| project\_id (optional) | String | Optional Project ID. |
| assigned (optional) | String | Optional Assigned. |
| custom\_fields (optional) | Array | Optional Custom Fields. |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| status | String | Request status. |
| message | String | Ticket Update Successful. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | String | Request status. |
| message | String | Ticket Update Fail. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Tickets-PutTicket-0_0_0-0)

```
HTTP/1.1 200 OK
{
  "status": true,
  "message": "Ticket Update Successful."
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Tickets-PutTicket-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "Ticket Update Fail."
}