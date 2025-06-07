## Expenses

### Expenses - Add Expense

```
POST yourdomain.com/api/expenses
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
| expense\_name (optional) | String | Optional. Expanse Name |
| note (optional) | String | Optional. Expanse Note |
| category | Number | Mandatory. Expense Category |
| amount | Decimal | Mandatory. Expense Amount |
| date | Date | Mandatory. Expense Date |
| clientid | Number | Optional. Customer id |
| currency | Number | Mandatory. Currency Field |
| tax | Number | Optional. Tax 1 |
| tax2 | Number | Optional. Tax 2 |
| paymentmode | Number | Optional. Payment mode |
| reference\_no (optional) | String | Optional. Reference # |
| recurring (optional) | String | Optional. recurring 1 to 12 or custom |
| repeat\_every\_custom (optional) | Number | Optional. if recurring is custom set number gap |
| repeat\_type\_custom (optional) | String | Optional. if recurring is custom set gap option day/week/month/year |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | Expense Added Successfully |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | Expense Update Fail |
| category | String | The Expense Category is not found. |
| date | String | The Expense date field is required. |
| amount | String | The Amount field is required. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Expenses-AddExpense-0_3_0-0)

```
HTTP/1.1 200 OK
{
  "status": true,
  "message": "Expense Added Successfully"
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Expenses-AddExpense-0_3_0-0)
- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Expenses-AddExpense-0_3_0-1)
- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Expenses-AddExpense-0_3_0-2)
- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Expenses-AddExpense-0_3_0-3)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "Expense Add Fail"
}
```

```
HTTP/1.1 409 Conflict
{
  "status": false,
  "error": {
     "category":"The Expense Category is not found"
 },
 "message": "The Expense Category is not found"
}
```

```
HTTP/1.1 409 Conflict
{
  "status": false,
  "error": {
     "date":"The Expense date field is required."
 },
 "message": "The Expense date field is required."
}
```

```
HTTP/1.1 409 Conflict
{
  "status": false,
  "error": {
     "amount":"The Amount field is required."
 },
 "message": "The Amount field is required."
}
```

### Expenses - Delete Expense

```
DELETE yourdomain.com/api/expenses/:id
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
| message | String | Expense Deleted Successfully |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | Expense Delete Fail |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Expenses-DeleteExpenses-0_3_0-0)

```
HTTP/1.1 200 OK
{
  "status": true,
  "message": "Expense Deleted Successfully"
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Expenses-DeleteExpenses-0_3_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "Expense Delete Fail"
}
```

### Expenses - Request Expense information

```
GET yourdomain.com/api/expenses/:id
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
| id | Number | Expense unique ID. |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| Expense | Array | Expense information. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | No data were found. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Expenses-GetExpense-0_3_0-0)

```
[\
    {\
        "id": "1",\
        "category": "1",\
        "currency": "1",\
        "amount": "50.00",\
        "tax": "0",\
        "tax2": "0",\
        "reference_no": "012457893",\
        "note": "AWS server hosting charges",\
        "expense_name": "Cloud Hosting",\
        "clientid": "1",\
        "project_id": "0",\
        "billable": "0",\
        "invoiceid": null,\
        "paymentmode": "2",\
        "date": "2021-09-01",\
        "recurring_type": "month",\
        "repeat_every": "1",\
        "recurring": "1",\
        "cycles": "12",\
        "total_cycles": "0",\
        "custom_recurring": "0",\
        "last_recurring_date": null,\
        "create_invoice_billable": "0",\
        "send_invoice_to_customer": "0",\
        "recurring_from": null,\
        "dateadded": "2021-09-01 12:26:34",\
        "addedfrom": "1",\
        "is_expense_created_in_xero": "0",\
        "userid": "1",\
        "company": "Company A",\
        "vat": "",\
        "phonenumber": "",\
        "country": "0",\
        "city": "",\
        "zip": "",\
        "state": "",\
        "address": "",\
        "website": "",\
        "datecreated": "2020-05-25 22:55:49",\
        "active": "1",\
        "leadid": null,\
        "billing_street": "",\
        "billing_city": "",\
        "billing_state": "",\
        "billing_zip": "",\
        "billing_country": "0",\
        "shipping_street": "",\
        "shipping_city": "",\
        "shipping_state": "",\
        "shipping_zip": "",\
        "shipping_country": "0",\
        "longitude": null,\
        "latitude": null,\
        "default_language": "",\
        "default_currency": "0",\
        "show_primary_contact": "0",\
        "stripe_id": null,\
        "registration_confirmed": "1",\
        "name": "Hosting Management",\
        "description": "server space and other settings",\
        "show_on_pdf": "0",\
        "invoices_only": "0",\
        "expenses_only": "0",\
        "selected_by_default": "0",\
        "taxrate": null,\
        "category_name": "Hosting Management",\
        "payment_mode_name": "Paypal",\
        "tax_name": null,\
        "tax_name2": null,\
        "taxrate2": null,\
        "expenseid": "1",\
        "customfields": []\
    }\
]
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Expenses-GetExpense-0_3_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "No data were found"
}
```

### Expenses - Search Expenses information

```
GET yourdomain.com/api/expenses/search/:keysearch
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
| keysearch | String | Search Keywords |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| Expenses | Array | Expenses Information |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status |
| message | String | No data were found |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Expenses-GetExpenseSearch-0_3_0-0)

```
[\
    {\
        "id": "1",\
        "category": "1",\
        "currency": "1",\
        "amount": "50.00",\
        "tax": "0",\
        "tax2": "0",\
        "reference_no": "012457893",\
        "note": "AWS server hosting charges",\
        "expense_name": "Cloud Hosting",\
        "clientid": "1",\
        "project_id": "0",\
        "billable": "0",\
        "invoiceid": null,\
        "paymentmode": "2",\
        "date": "2021-09-01",\
        "recurring_type": "month",\
        "repeat_every": "1",\
        "recurring": "1",\
        "cycles": "12",\
        "total_cycles": "0",\
        "custom_recurring": "0",\
        "last_recurring_date": null,\
        "create_invoice_billable": "0",\
        "send_invoice_to_customer": "0",\
        "recurring_from": null,\
        "dateadded": "2021-09-01 12:26:34",\
        "addedfrom": "1",\
        "is_expense_created_in_xero": "0",\
        "userid": "1",\
        "company": "Company A",\
        "vat": "",\
        "phonenumber": "",\
        "country": "0",\
        "city": "",\
        "zip": "",\
        "state": "",\
        "address": "",\
        "website": "",\
        "datecreated": "2020-05-25 22:55:49",\
        "active": "1",\
        "leadid": null,\
        "billing_street": "",\
        "billing_city": "",\
        "billing_state": "",\
        "billing_zip": "",\
        "billing_country": "0",\
        "shipping_street": "",\
        "shipping_city": "",\
        "shipping_state": "",\
        "shipping_zip": "",\
        "shipping_country": "0",\
        "longitude": null,\
        "latitude": null,\
        "default_language": "",\
        "default_currency": "0",\
        "show_primary_contact": "0",\
        "stripe_id": null,\
        "registration_confirmed": "1",\
        "name": "Hosting Management",\
        "description": "server space and other settings",\
        "show_on_pdf": "0",\
        "invoices_only": "0",\
        "expenses_only": "0",\
        "selected_by_default": "0",\
        "taxrate": null,\
        "category_name": "Hosting Management",\
        "payment_mode_name": "Paypal",\
        "tax_name": null,\
        "tax_name2": null,\
        "taxrate2": null,\
        "expenseid": "1",\
        "customfields": []\
    }\
]
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Expenses-GetExpenseSearch-0_3_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "No data were found"
}
```

### Expenses - Update a Expense

```
PUT yourdomain.com/api/expenses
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
| expense\_name (optional) | String | Optional. Name |
| note (optional) | String | Optional. Note |
| category | Number | Mandatory. Expense Category |
| amount | Decimal | Mandatory. Expense Amount |
| date | Date | Mandatory. Expense Date |
| clientid | Number | Optional. Customer id |
| currency | Number | Mandatory. currency field |
| tax | Number | Optional. Tax 1 |
| tax2 | Number | Optional. Tax 2 |
| paymentmode | Number | Optional. Payment mode |
| reference\_no (optional) | String | Optional. Reference # |
| recurring (optional) | String | Optional. recurring 1 to 12 or custom |
| repeat\_every\_custom (optional) | Number | Optional. if recurring is custom set number gap |
| repeat\_type\_custom (optional) | String | Optional. if recurring is custom set gap option day/week/month/year |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | Expense Updated Successfully |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | Expense Update Fail |
| category | String | The Expense Category is not found. |
| date | String | The Expense date field is required. |
| amount | String | The Amount field is required. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Expenses-PutExpense-0_3_0-0)

```
HTTP/1.1 200 OK
{
  "status": true,
  "message": "Expense Updated Successfully"
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Expenses-PutExpense-0_3_0-0)
- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Expenses-PutExpense-0_3_0-1)
- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Expenses-PutExpense-0_3_0-2)
- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Expenses-PutExpense-0_3_0-3)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "Expense Update Fail"
}
```

```
HTTP/1.1 409 Conflict
{
  "status": false,
  "error": {
     "category":"The Expense Category is not found"
 },
 "message": "The Expense Category is not found"
}
```

```
HTTP/1.1 409 Conflict
{
  "status": false,
  "error": {
     "date":"The Expense date field is required."
 },
 "message": "The Expense date field is required."
}
```

```
HTTP/1.1 409 Conflict
{
  "status": false,
  "error": {
     "amount":"The Amount field is required."
 },
 "message": "The Amount field is required."
}