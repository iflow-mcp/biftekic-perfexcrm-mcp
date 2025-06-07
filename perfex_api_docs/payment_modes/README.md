## Payment Modes

### Payment Modes - Request Payment Modes information

```
GET yourdomain.com/api/payment_modes/:id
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
| id | Number | Payment Modes unique ID. |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| Payment Modes | Object | information. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | No data were found. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-PaymentModes-GetPaymentModes-0_0_0-0)

```
HTTP/1.1 200 OK
{
    "id": "1",
    "name": "Bank",
    "description": "",
    "show_on_pdf": "0",
    "invoices_only": "0",
    "expenses_only": "0",
    "selected_by_default": "1",
    "active": "1"
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-PaymentModes-GetPaymentModes-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "No data were found"
}
```

### Payment Modes - Search Payment Modes Information

```
GET yourdomain.com/api/payment_modes/search/:keysearch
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
| Payment Modes | Object | information. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | No data were found. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-PaymentModes-GetPaymentModesSearch-0_0_0-0)

```
HTTP/1.1 200 OK
    {
      "id": "1",
      "name": "Bank",
      "description": "",
      "show_on_pdf": "0",
      "invoices_only": "0",
      "expenses_only": "0",
      "selected_by_default": "1",
      "active": "1"
  }
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-PaymentModes-GetPaymentModesSearch-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "No data were found"
}