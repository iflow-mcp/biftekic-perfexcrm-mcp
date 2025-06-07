## Leads

### Leads - Add New Lead

```
POST yourdomain.com/api/leads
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
| source | String | Mandatory Lead source. |
| status | String | Mandatory Lead Status. |
| name | String | Mandatory Lead Name. |
| assigned | String | Mandatory Lead assigned. |
| client\_id (optional) | String | Optional Lead From Customer. |
| tags (optional) | String | Optional Lead tags. |
| contact (optional) | String | Optional Lead contact. |
| title (optional) | String | Optional Position. |
| email (optional) | String | Optional Lead Email Address. |
| website (optional) | String | Optional Lead Website. |
| phonenumber (optional) | String | Optional Lead Phone. |
| company (optional) | String | Optional Lead company. |
| address (optional) | String | Optional Lead address. |
| city (optional) | String | Optional Lead City. |
| zip (optional) | String | Optional Zip Code. |
| state (optional) | String | Optional Lead state. |
| country (optional) | String | Optional Lead Country. |
| default\_language (optional) | String | Optional Lead Default Language. |
| description (optional) | String | Optional Lead description. |
| custom\_contact\_date (optional) | String | Optional Lead From Customer. |
| contacted\_today (optional) | String | Optional Lead Contacted Today. |
| is\_public (optional) | String | Optional Lead google sheet id. |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | Lead add successful. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | add fail. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Leads-PostLead-0_0_0-0)

```
HTTP/1.1 200 OK
{
  "status": true,
  "message": "Lead add successful."
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Leads-PostLead-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "Lead add fail."
}
```

### Leads - Delete a Lead

```
DELETE yourdomain.com/api/delete/leads/:id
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
| id | Number | lead unique ID. |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| status | String | Request status. |
| message | String | Lead Delete Successful. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | Lead Delete Fail. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Leads-DeleteLead-0_0_0-0)

```
HTTP/1.1 200 OK
{
  "status": true,
  "message": "Lead Delete Successful."
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Leads-DeleteLead-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "Lead Delete Fail."
}
```

### Leads - Request Lead information

```
GET yourdomain.com/api/leads/:id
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
| id | Number | Lead unique ID. |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| Lead | Object | information. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | No data were found. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Leads-GetLead-0_0_0-0)

```
HTTP/1.1 200 OK
{
    "id": "17",
    "hash": "c6e938f8b7a40b1bcfd98dc04f6eeee0-60d9c039da373a685fc0f74d4bfae631",
    "name": "Lead name",
    "contact": "",
    "title": "",
    "company": "Themesic Interactive",
    "description": "",
    "country": "243",
    "zip": null,
    "city": "London",
    "zip": "WC13KJ",
    "state": "London",
    "address": "1a The Alexander Suite Silk Point",
    "assigned": "5",
    "dateadded": "2019-07-18 08:59:28",
    "from_form_id": "0",
    "status": "0",
    "source": "4",
    ...
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Leads-GetLead-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "No data were found"
}
```

### Leads - Request all Leads

```
GET yourdomain.com/api/leads/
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
| Lead | Object | information. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | No data were found. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Leads-GetLeads-0_0_0-0)

```
HTTP/1.1 200 OK
{
    "id": "17",
    "hash": "c6e938f8b7a40b1bcfd98dc04f6eeee0-60d9c039da373a685fc0f74d4bfae631",
    "name": "Lead name",
    "contact": "",
    "title": "",
    "company": "Themesic Interactive",
    "description": "",
    "country": "243",
    "zip": null,
    "city": "London",
    "zip": "WC13KJ",
    "state": "London",
    "address": "1a The Alexander Suite Silk Point",
    "assigned": "5",
    "dateadded": "2019-07-18 08:59:28",
    "from_form_id": "0",
    "status": "0",
    "source": "4",
    ...
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Leads-GetLeads-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "No data were found"
}
```

### Leads - Search Lead Information

```
GET yourdomain.com/api/leads/search/:keysearch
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
| Lead | Object | information. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | No data were found. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Leads-GetLeadSearch-0_0_0-0)

```
HTTP/1.1 200 OK
{
    "id": "17",
    "hash": "c6e938f8b7a40b1bcfd98dc04f6eeee0-60d9c039da373a685fc0f74d4bfae631",
    "name": "Lead name",
    "contact": "",
    "title": "",
    "company": "Themesic Interactive",
    "description": "",
    "country": "243",
    "zip": null,
    "city": "London",
    "zip": "WC13KJ",
    "state": "London",
    "address": "1a The Alexander Suite Silk Point",
    "assigned": "5",
    "dateadded": "2019-07-18 08:59:28",
    "from_form_id": "0",
    "status": "0",
    "source": "4",
    ...
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Leads-GetLeadSearch-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "No data were found"
}
```

### Leads - Update a lead

```
PUT yourdomain.com/api/leads/:id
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
| source | String | Mandatory Lead source. |
| status | String | Mandatory Lead Status. |
| name | String | Mandatory Lead Name. |
| assigned | String | Mandatory Lead assigned. |
| client\_id (optional) | String | Optional Lead From Customer. |
| tags (optional) | String | Optional Lead tags. |
| contact (optional) | String | Optional Lead contact. |
| title (optional) | String | Optional Position. |
| email (optional) | String | Optional Lead Email Address. |
| website (optional) | String | Optional Lead Website. |
| phonenumber (optional) | String | Optional Lead Phone. |
| company (optional) | String | Optional Lead company. |
| address (optional) | String | Optional Lead address. |
| city (optional) | String | Optional Lead City. |
| zip (optional) | String | Optional Zip Code. |
| state (optional) | String | Optional Lead state. |
| country (optional) | String | Optional Lead Country. |
| default\_language (optional) | String | Optional Lead Default Language. |
| description (optional) | String | Optional Lead description. |
| lastcontact (optional) | String | Optional Lead Last Contact. |
| is\_public (optional) | String | Optional Lead google sheet id. |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | Lead Update Successful. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | Lead Update Fail. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Leads-PutLead-0_0_0-0)

```
HTTP/1.1 200 OK
{
  "status": true,
  "message": "Lead Update Successful."
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Leads-PutLead-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "Lead Update Fail."
}