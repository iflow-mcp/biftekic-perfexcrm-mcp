## Customers

### Customers - Add New Customer

```
POST yourdomain.com/api/customers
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
| company | String | Mandatory Customer company. |
| vat (optional) | String | Optional Vat. |
| phonenumber (optional) | String | Optional Customer Phone. |
| website (optional) | String | Optional Customer Website. |
| groups\_in (optional) | Number\[\] | Optional Customer groups. |
| default\_language (optional) | String | Optional Customer Default Language. |
| default\_currency (optional) | String | Optional default currency. |
| address (optional) | String | Optional Customer address. |
| city (optional) | String | Optional Customer City. |
| state (optional) | String | Optional Customer state. |
| zip (optional) | String | Optional Zip Code. |
| partnership\_type (optional) | String | Optional Customer partnership type. |
| country (optional) | String | Optional country. |
| billing\_street (optional) | String | Optional Billing Address: Street. |
| billing\_city (optional) | String | Optional Billing Address: City. |
| billing\_state (optional) | Number | Optional Billing Address: State. |
| billing\_zip (optional) | String | Optional Billing Address: Zip. |
| billing\_country (optional) | String | Optional Billing Address: Country. |
| shipping\_street (optional) | String | Optional Shipping Address: Street. |
| shipping\_city (optional) | String | Optional Shipping Address: City. |
| shipping\_state (optional) | String | Optional Shipping Address: State. |
| shipping\_zip (optional) | String | Optional Shipping Address: Zip. |
| shipping\_country (optional) | String | Optional Shipping Address: Country. |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | Customer add successful. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | Customer add fail. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Customers-PostCustomer-0_0_0-0)

```
HTTP/1.1 200 OK
{
  "status": true,
  "message": "Customer add successful."
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Customers-PostCustomer-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "Customer add fail."
}
```

### Customers - Delete a Customer

```
DELETE yourdomain.com/api/delete/customers/:id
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
| id | Number | Customer unique ID. |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| status | String | Request status. |
| message | String | Customer Delete Successful. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | Customer Delete Fail. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Customers-DeleteCustomer-0_0_0-0)

```
HTTP/1.1 200 OK
{
  "status": true,
  "message": "Customer Delete Successful."
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Customers-DeleteCustomer-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "Customer Delete Fail."
}
```

### Customers - Request customer information

```
GET yourdomain.com/api/customers/:id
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
| id | Number | customer unique ID. |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| customer | Object | information. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | No data were found. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Customers-GetCustomer-0_0_0-0)

```
HTTP/1.1 200 OK
{
     "id": "28",
     "name": "Test1",
     "description": null,
     "status": "1",
     "clientid": "11",
     "billing_type": "3",
     "start_date": "2019-04-19",
     "deadline": "2019-08-30",
     "customer_created": "2019-07-16",
     "date_finished": null,
     "progress": "0",
     "progress_from_tasks": "1",
     "customer_cost": "0.00",
     "customer_rate_per_hour": "0.00",
     "estimated_hours": "0.00",
     "addedfrom": "5",
     "rel_type": "customer",
     "potential_revenue": "0.00",
     "potential_margin": "0.00",
     "external": "E",
    ...
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Customers-GetCustomer-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "No data were found"
}
```

### Customers - Search Customer Information

```
GET yourdomain.com/api/customers/search/:keysearch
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
| customer | Object | information. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | No data were found. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Customers-GetCustomerSearch-0_0_0-0)

```
HTTP/1.1 200 OK
{
     "id": "28",
     "name": "Test1",
     "description": null,
     "status": "1",
     "clientid": "11",
     "billing_type": "3",
     "start_date": "2019-04-19",
     "deadline": "2019-08-30",
     "customer_created": "2019-07-16",
     "date_finished": null,
     "progress": "0",
     "progress_from_tasks": "1",
     "customer_cost": "0.00",
     "customer_rate_per_hour": "0.00",
     "estimated_hours": "0.00",
     "addedfrom": "5",
     "rel_type": "customer",
     "potential_revenue": "0.00",
     "potential_margin": "0.00",
     "external": "E",
    ...
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Customers-GetCustomerSearch-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "No data were found"
}
```

### Customers - Update a Customer

```
PUT yourdomain.com/api/customers/:id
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
| company | String | Mandatory Customer company. |
| vat (optional) | String | Optional Vat. |
| phonenumber (optional) | String | Optional Customer Phone. |
| website (optional) | String | Optional Customer Website. |
| groups\_in (optional) | Number\[\] | Optional Customer groups. |
| default\_language (optional) | String | Optional Customer Default Language. |
| default\_currency (optional) | String | Optional default currency. |
| address (optional) | String | Optional Customer address. |
| city (optional) | String | Optional Customer City. |
| state (optional) | String | Optional Customer state. |
| zip (optional) | String | Optional Zip Code. |
| country (optional) | String | Optional country. |
| billing\_street (optional) | String | Optional Billing Address: Street. |
| billing\_city (optional) | String | Optional Billing Address: City. |
| billing\_state (optional) | Number | Optional Billing Address: State. |
| billing\_zip (optional) | String | Optional Billing Address: Zip. |
| billing\_country (optional) | String | Optional Billing Address: Country. |
| shipping\_street (optional) | String | Optional Shipping Address: Street. |
| shipping\_city (optional) | String | Optional Shipping Address: City. |
| shipping\_state (optional) | String | Optional Shipping Address: State. |
| shipping\_zip (optional) | String | Optional Shipping Address: Zip. |
| shipping\_country (optional) | String | Optional Shipping Address: Country. |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | Customer Update Successful. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | Customer Update Fail. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Customers-PutCustomer-0_0_0-0)

```
HTTP/1.1 200 OK
{
  "status": true,
  "message": "Customer Update Successful."
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Customers-PutCustomer-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "Customer Update Fail."
}