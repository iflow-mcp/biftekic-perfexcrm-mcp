## Payments

### Payments - Add New Payment

```
POST yourdomain.com/api/payments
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
| amount | String | Mandatory Payment Amount. |
| date | Date | Mandatory Payment Date. |
| paymentmode | String | Mandatory Payment Mode. |
| invoiceid | String | Mandatory Invoice ID. |
| transactionid (optional) | String | Optional Transaction ID. |
| note (optional) | String | Optional Note. |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| status | String | Request status. |
| message | String | Payment add successful. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | String | Request status. |
| message | String | Payment add fail. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Payments-PostPayment-0_0_0-0)

```
HTTP/1.1 200 OK
{
  "status": true,
  "message": "Payment add successful."
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Payments-PostPayment-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "Payment add fail."
}
```

### Payments - Delete a Payment

```
DELETE yourdomain.com/api/delete/payments/:id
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
| id | Number | Payment unique ID. |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| status | String | Request status. |
| message | String | Payment Delete Successful. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | String | Request status. |
| message | String | Payment Delete Fail. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Payments-DeletePayment-0_0_0-0)

```
HTTP/1.1 200 OK
{
  "status": true,
  "message": "Payment Delete Successful."
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Payments-DeletePayment-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "Payment Delete Fail."
}
```

### Payments - Request Payments information

```
GET yourdomain.com/api/payments/:id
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
| id | Number | Payments unique ID. |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| Payments | Object | information. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | No data were found. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Payments-GetPayments-0_0_0-0)

```
HTTP/1.1 200 OK
{
    "id": "1",
    "invoiceid": "1",
    "amount": "100.00",
    "paymentmode": "1",
    "paymentmethod": null,
    "date": "2019-07-19",
    "daterecorded": "2019-07-19 11:21:49",
    "note": "Payment for Invoice 1",
    "transactionid": null
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Payments-GetPayments-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "No data were found"
}
```

### Payments - Search Payments Information

```
GET yourdomain.com/api/payments/search/:keysearch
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
| Payments | Object | information. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | No data were found. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Payments-GetPaymentSearch-0_0_0-0)

```
HTTP/1.1 200 OK
    {
      "id": "1",
      "invoiceid": "1",
      "amount": "100.00",
      "paymentmode": "1",
      "paymentmethod": null,
      "date": "2019-07-19",
      "daterecorded": "2019-07-19 11:21:49",
      "note": "Payment for Invoice 1",
      "transactionid": null
  }
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Payments-GetPaymentSearch-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "No data were found"
}
```

### Payments - Update a Payment

```
PUT yourdomain.com/api/payments/:id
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
| amount | String | Mandatory Payment Amount. |
| date | Date | Mandatory Payment Date. |
| paymentmode | String | Mandatory Payment Mode. |
| transactionid (optional) | String | Optional Transaction ID. |
| note (optional) | String | Optional Note. |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| status | String | Request status. |
| message | String | Payment Update Successful. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | String | Request status. |
| message | String | Payment Update Fail. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Payments-PutPayment-0_0_0-0)

```
HTTP/1.1 200 OK
{
  "status": true,
  "message": "Payment Update Successful."
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Payments-PutPayment-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "Payment Update Fail."
}