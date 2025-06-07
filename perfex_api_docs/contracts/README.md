## Contracts

### Contracts - Add New Contract

```
POST yourdomain.com/api/contracts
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
| subject | String | Mandatory. Contract subject |
| datestart | Date | Mandatory. Contract start date |
| client | Number | Mandatory. Customer ID |
| dateend | Date | Optional. Contract end date |
| contract\_type | Number | Optional. Contract type |
| contract\_value | Number | Optional. Contract value |
| description | String | Optional. Contract description |
| content | String | Optional. Contract content |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | Contracts Added Successfully |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | Contract add fail |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Contracts-PostContract-0_3_0-0)

```
HTTP/1.1 200 OK
{
  "status": true,
  "message": "Contract Added Successfully"
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Contracts-PostContract-0_3_0-0)
- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Contracts-PostContract-0_3_0-1)
- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Contracts-PostContract-0_3_0-2)
- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Contracts-PostContract-0_3_0-3)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "Contract ID Exists"
}
```

```
  HTTP/1.1 404 Not Found
   {
	    "status": false,
	    "error": {
	        "newitems[]": "The Start date field is required"
	    },
	    "message": "<p>The Start date field is required</p>\n"
	}
```

```
  HTTP/1.1 404 Not Found
   {
	    "status": false,
	    "error": {
	        "subtotal": "The Subject field is required"
	    },
	    "message": "<p>The Subject field is required</p>\n"
	}
```

```
  HTTP/1.1 404 Not Found
   {
	    "status": false,
	    "error": {
	        "total": "The Customer ID is required"
	    },
	    "message": "<p>The Customer ID is required</p>\n"
	}
```

### Contracts - Add New Contract

```
POST yourdomain.com/api/contracts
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
| subject | String | Mandatory. Contract subject |
| datestart | Date | Mandatory. Contract start date |
| client | Number | Mandatory. Customer ID |
| dateend | Date | Optional. Contract end date |
| contract\_type | Number | Optional. Contract type |
| contract\_value | Number | Optional. Contract value |
| description | String | Optional. Contract description |
| content | String | Optional. Contract content |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | Contracts Added Successfully |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | Contract add fail |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Contracts-PostContract-0_3_0-0)

```
HTTP/1.1 200 OK
{
  "status": true,
  "message": "Contract Added Successfully"
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Contracts-PostContract-0_3_0-0)
- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Contracts-PostContract-0_3_0-1)
- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Contracts-PostContract-0_3_0-2)
- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Contracts-PostContract-0_3_0-3)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "Contract ID Exists"
}
```

```
  HTTP/1.1 404 Not Found
   {
	    "status": false,
	    "error": {
	        "newitems[]": "The Start date field is required"
	    },
	    "message": "<p>The Start date field is required</p>\n"
	}
```

```
  HTTP/1.1 404 Not Found
   {
	    "status": false,
	    "error": {
	        "subtotal": "The Subject field is required"
	    },
	    "message": "<p>The Subject field is required</p>\n"
	}
```

```
  HTTP/1.1 404 Not Found
   {
	    "status": false,
	    "error": {
	        "total": "The Customer ID is required"
	    },
	    "message": "<p>The Customer ID is required</p>\n"
	}
```

### Contracts - Delete Contract

```
DELETE yourdomain.com/api/contracts/:id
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
| status | Boolean | Request status. |
| message | String | Contract Deleted Successfully |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | Contract Delete Fail |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Contracts-DeleteContract-0_3_0-0)

```
HTTP/1.1 200 OK
{
  "status": true,
  "message": "Contract Deleted Successfully"
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Contracts-DeleteContract-0_3_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "Contract Delete Fail"
}
```

### Contracts - Request Contract information

```
GET yourdomain.com/api/contracts/:id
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
| id | Number | Contact unique ID |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| Contracts | Object | information. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | No data were found. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Contracts-GetContract-0_3_0-0)

```
  HTTP/1.1 200 OK
	    {
	    "id": "1",
	    "content": "",
	    "description": "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged. It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more recently with desktop publishing software like Aldus PageMaker including versions of Lorem Ipsum.",
	    "subject": "New Contract",
	    "client": "9",
	    "datestart": "2022-11-21",
	    "dateend": "2027-11-21",
	    "contract_type": "1",
	    "project_id": "0",
	    "addedfrom": "1",
	    "dateadded": "2022-11-21 12:45:58",
	    "isexpirynotified": "0",
	    "contract_value": "13456.00",
	    "trash": "0",
	    "not_visible_to_client": "0",
	    "hash": "31caaa36b9ea1f45a688c7e859d3ae70",
	    "signed": "0",
	    "signature": null,
	    "marked_as_signed": "0",
	    "acceptance_firstname": null,
	    "acceptance_lastname": null,
	    "acceptance_email": null,
	    "acceptance_date": null,
	    "acceptance_ip": null,
	    "short_link": null,
	    "name": "Development Contracts",
	    "userid": "9",
	    "company": "8web",
	    "vat": "",
	    "phonenumber": "",
	    "country": "0",
	    "city": "",
	    "zip": "",
	    "state": "",
	    "address": "",
	    "website": "",
	    "datecreated": "2022-08-11 14:07:26",
	    "active": "1",
	    "leadid": null,
	    "billing_street": "",
	    "billing_city": "",
	    "billing_state": "",
	    "billing_zip": "",
	    "billing_country": "0",
	    "shipping_street": "",
	    "shipping_city": "",
	    "shipping_state": "",
	    "shipping_zip": "",
	    "shipping_country": "0",
	    "longitude": null,
	    "latitude": null,
	    "default_language": "",
	    "default_currency": "0",
	    "show_primary_contact": "0",
	    "stripe_id": null,
	    "registration_confirmed": "1",
	    "type_name": "Development Contracts",
	    "attachments": [],
	    "customfields": [],
	    }
