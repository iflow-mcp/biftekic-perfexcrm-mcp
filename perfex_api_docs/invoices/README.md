## Invoices

### Invoices - Add New invoice

```
POST yourdomain.com/api/invoices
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
| clientid | Number | Mandatory. Customer id |
| number | Number | Mandatory. Invoice Number |
| date | Date | Mandatory. Invoice Date |
| currency | Number | Mandatory. currency field |
| newitems | Array | Mandatory. New Items to be added |
| subtotal | Decimal | Mandatory. calculation based on item Qty, Rate and Tax |
| total | Decimal | Mandatory. calculation based on subtotal, Discount and Adjustment |
| billing\_street | String | Mandatory. Street Address |
| allowed\_payment\_modes | Array | Mandatory. Payment modes |
| billing\_city (optional) | String | Optional. City Name for billing |
| billing\_state (optional) | String | Optional. Name of state for billing |
| billing\_zip (optional) | Number | Optional. Zip code |
| billing\_country (optional) | Number | Optional. Country code |
| include\_shipping (optional) | boolean | Optional. set yes if you want add Shipping Address<br>Default value: `no` |
| show\_shipping\_on\_invoice (optional) | boolean | Optional. Shows shipping details in invoice. |
| shipping\_street (optional) | String | Optional. Address of shipping |
| shipping\_city (optional) | String | Optional. City name for shipping |
| shipping\_state (optional) | String | Optional. Name of state for shipping |
| shipping\_zip (optional) | Number | Optional. Zip code for shipping |
| shipping\_country (optional) | Number | Optional. Country code |
| duedate (optional) | Date | Optional. Due date for Invoice |
| cancel\_overdue\_reminders (optional) | boolean | Optional. Prevent sending overdue remainders for invoice |
| tags (optional) | String | Optional. TAGS comma separated |
| sale\_agent (optional) | Number | Optional. Sale Agent name |
| recurring (optional) | String | Optional. recurring 1 to 12 or custom |
| discount\_type (optional) | String | Optional. before\_tax / after\_tax discount type |
| repeat\_every\_custom (optional) | Number | Optional. if recurring is custom set number gap |
| repeat\_type\_custom (optional) | String | Optional. if recurring is custom set gap option day/week/month/year |
| cycles (optional) | Number | Optional. number of cycles 0 for infinite |
| adminnote (optional) | String | Optional. notes by admin |
| removed\_items (optional) | Array | Optional. Items to be removed |
| clientnote (optional) | String | Optional. client notes |
| terms (optional) | String | Optional. Terms |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | Invoice Added Successfully |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | Invoice add fail |
| newitems\[\] | String | The Items field is required |
| number | String | The Invoice number is already in use |
| allowed\_payment\_modes\[\] | String | The Allow Payment Mode field is required |
| billing\_street | String | The Billing Street field is required |
| subtotal | String | The Sub Total field is required |
| total | String | The Total field is required |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Invoices-PostInvoice-0_1_0-0)

```
HTTP/1.1 200 OK
{
  "status": true,
  "message": "Invoice Added Successfully"
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Invoices-PostInvoice-0_1_0-0)
- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Invoices-PostInvoice-0_1_0-1)
- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Invoices-PostInvoice-0_1_0-2)
- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Invoices-PostInvoice-0_1_0-3)
- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Invoices-PostInvoice-0_1_0-4)
- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Invoices-PostInvoice-0_1_0-5)
- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Invoices-PostInvoice-0_1_0-6)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "Invoice Add Fail"
}
```

```
    HTTP/1.1 409 Conflict
    {
      "status": false,
      "error": {
			"number":"The Invoice number is already in use"
		},
		"message": "The Invoice number is already in use"
    }
```

```
  HTTP/1.1 404 Not Found
   {
	    "status": false,
	    "error": {
	        "allowed_payment_modes[]": "The Allow Payment Mode field is required."
	    },
	    "message": "<p>The Allow Payment Mode field is required.</p>\n"
	}
```

```
  HTTP/1.1 404 Not Found
   {
	    "status": false,
	    "error": {
	        "billing_street": "The Billing Street field is required"
	    },
	    "message": "<p>The Billing Street field is required</p>\n"
	}
```

```
  HTTP/1.1 404 Not Found
   {
	    "status": false,
	    "error": {
	        "newitems[]": "The Items field is required"
	    },
	    "message": "<p>The Items field is required</p>\n"
	}
```

```
  HTTP/1.1 404 Not Found
   {
	    "status": false,
	    "error": {
	        "subtotal": "The Sub Total field is required"
	    },
	    "message": "<p>The Sub Total field is required</p>\n"
	}
```

```
  HTTP/1.1 404 Not Found
   {
	    "status": false,
	    "error": {
	        "total": "The Total field is required"
	    },
	    "message": "<p>The Total field is required</p>\n"
	}
```

### Invoices - Delete invoice

```
DELETE yourdomain.com/api/invoices/:id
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
| message | String | Invoice Deleted Successfully |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | Invoice Delete Fail |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Invoices-DeleteInvoice-0_1_0-0)

```
HTTP/1.1 200 OK
{
  "status": true,
  "message": "Invoice Deleted Successfully"
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Invoices-DeleteInvoice-0_1_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "Invoice Delete Fail"
}
```

### Invoices - Request invoice information

```
GET yourdomain.com/api/invoices/:id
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
| Invoice | Object | Invoice information. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | No data were found. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Invoices-GetInvoice-0_1_0-0)

```
  HTTP/1.1 200 OK
  {
      "id": "2",
      "sent": "0",
      "datesend": null,
      "clientid": "1",
      "deleted_customer_name": null,
      "number": "2",
      "prefix": "INV-",
      "number_format": "1",
      "datecreated": "2020-05-26 19:53:11",
      "date": "2020-05-26",
      "duedate": "2020-06-25",
      "currency": "1",
      "subtotal": "5.00",
      "total_tax": "0.00",
      "total": "5.00",
      "adjustment": "0.00",
      "addedfrom": "0",
      "hash": "7bfac86da004df5364407574d4d1dbf2",
      "status": "1",
      "clientnote": null,
      "adminnote": null,
      "last_overdue_reminder": null,
      "cancel_overdue_reminders": "0",
      "allowed_payment_modes": "['1']",
      "token": null,
      "discount_percent": "0.00",
      "discount_total": "0.00",
      "discount_type": "",
      "recurring": "0",
      "recurring_type": null,
      "custom_recurring": "0",
      "cycles": "0",
      "total_cycles": "0",
      "is_recurring_from": null,
      "last_recurring_date": null,
      "terms": null,
      "sale_agent": "0",
      "billing_street": "",
      "billing_city": "",
      "billing_state": "",
      "billing_zip": "",
      "billing_country": null,
      "shipping_street": null,
      "shipping_city": null,
      "shipping_state": null,
      "shipping_zip": null,
      "shipping_country": null,
      "include_shipping": "0",
      "show_shipping_on_invoice": "1",
      "show_quantity_as": "1",
      "project_id": "0",
      "subscription_id": "0",
      "symbol": "$",
      "name": "USD",
      "decimal_separator": ".",
      "thousand_separator": ",",
      "placement": "before",
      "isdefault": "1",
      "currencyid": "1",
      "currency_name": "USD",
      "total_left_to_pay": "5.00",
      "items": [\
       {\
          "id": "2",\
          "rel_id": "2",\
          "rel_type": "invoice",\
          "description": "12MP Dual Camera with cover",\
          "long_description": "The JBL Cinema SB110 is a hassle-free soundbar",\
          "qty": "1.00",\
          "rate": "5.00",\
          "unit": "",\
          "item_order": "1"\
          }\
      ],
      "attachments": [],
      "visible_attachments_to_customer_found": false,
      "client": {
      "userid": "1",
      "company": "trueline",
      "vat": "",
      "phonenumber": "",
      "country": "0",
      "city": "",
      "zip": "",
      "state": "",
      "address": "",
      "website": "",
      "datecreated": "2020-05-19 20:07:49",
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
      "default_language": "english",
      "default_currency": "0",
      "show_primary_contact": "0",
      "stripe_id": null,
      "registration_confirmed": "1",
      "addedfrom": "1"
  },
  "payments": [],
  "scheduled_email": null
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Invoices-GetInvoice-0_1_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "No data were found"
}
```

### Invoices - Search invoice information

```
GET yourdomain.com/api/invoices/search/:keysearch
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
| Invoice | Object | Information. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | No data were found. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Invoices-GetInvoiceSearch-0_1_0-0)

```
HTTP/1.1 200 OK
  {
      "id": "19",
      "sent": "0",
      "datesend": null,
      "clientid": "3",
      "deleted_customer_name": null,
      "number": "19",
      "prefix": "INV-",
      "number_format": "1",
      "datecreated": "2020-08-18 21:19:51",
      "date": "2020-07-04",
      "duedate": "2020-08-03",
      "currency": "1",
      "subtotal": "20.00",
      "total_tax": "1.80",
      "total": "21.80",
      "adjustment": "0.00",
      "addedfrom": "1",
      "hash": "809c0e4c9efba2a3bedfdb5871dc6240",
      "status": "2",
      "clientnote": "",
      "adminnote": "",
      "last_overdue_reminder": null,
      "cancel_overdue_reminders": "0",
      "allowed_payment_modes": "['1']",
      "token": null,
      "discount_percent": "0.00",
      "discount_total": "0.00",
      "discount_type": "",
      "recurring": "0",
      "recurring_type": null,
      "custom_recurring": "0",
      "cycles": "0",
      "total_cycles": "0",
      "is_recurring_from": null,
      "last_recurring_date": null,
      "terms": "",
      "sale_agent": "0",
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
      "include_shipping": "0",
      "show_shipping_on_invoice": "1",
      "show_quantity_as": "1",
      "project_id": "0",
      "subscription_id": "0",
      "userid": "3",
      "company": "xyz",
      "vat": "",
      "phonenumber": "",
      "country": "0",
      "city": "",
      "zip": "",
      "state": "",
      "address": "",
      "website": "",
      "active": "1",
      "leadid": null,
      "longitude": null,
      "latitude": null,
      "default_language": "",
      "default_currency": "0",
      "show_primary_contact": "0",
      "stripe_id": null,
      "registration_confirmed": "1",
      "invoiceid": "19"
  }
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Invoices-GetInvoiceSearch-0_1_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "No Data Were Found"
}
```

### Invoices - Update invoice

```
PUT yourdomain.com/api/invoices/:id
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
| clientid | Number | Mandatory Customer id. |
| number | Number | Mandatory. Invoice Number |
| date | Date | Mandatory. Invoice Date |
| currency | Number | Mandatory. currency field |
| newitems | Array | Mandatory. New Items to be added |
| subtotal | Decimal | Mandatory. calculation based on item Qty, Rate and Tax |
| total | Decimal | Mandatory. calculation based on subtotal, Discount and Adjustment |
| billing\_street | String | Mandatory. Street Address |
| allowed\_payment\_modes | Array | Mandatory. Payment modes |
| billing\_city (optional) | String | Optional. City Name for billing |
| billing\_state (optional) | String | Optional. Name of state for billing |
| billing\_zip (optional) | Number | Optional. Zip code |
| billing\_country (optional) | Number | Optional. Country code |
| include\_shipping (optional) | boolean | Optional. set yes if you want add Shipping Address<br>Default value: `no` |
| show\_shipping\_on\_invoice (optional) | boolean | Optional. Shows shipping details in invoice. |
| shipping\_street (optional) | String | Optional. Address of shipping |
| shipping\_city (optional) | String | Optional. City name for shipping |
| shipping\_state (optional) | String | Optional. Name of state for shipping |
| shipping\_zip (optional) | Number | Optional. Zip code for shipping |
| shipping\_country (optional) | Number | Optional. Country code |
| duedate (optional) | Date | Optional. Due date for Invoice |
| cancel\_overdue\_reminders (optional) | boolean | Optional. Prevent sending overdue remainders for invoice |
| tags (optional) | String | Optional. TAGS comma separated |
| sale\_agent (optional) | Number | Optional. Sale Agent name |
| recurring (optional) | String | Optional. recurring 1 to 12 or custom |
| discount\_type (optional) | String | Optional. before\_tax / after\_tax discount type |
| repeat\_every\_custom (optional) | Number | Optional. if recurring is custom set number gap |
| repeat\_type\_custom (optional) | String | Optional. if recurring is custom set gap option day/week/month/year |
| cycles (optional) | Number | Optional. number of cycles 0 for infinite |
| adminnote (optional) | String | Optional. notes by admin |
| items (optional) | Array | Optional. Existing items with Id |
| removed\_items (optional) | Array | Optional. Items to be removed |
| clientnote (optional) | String | Optional. client notes |
| terms (optional) | String | Optional. Terms |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| number | String | The Invoice number is already in use |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Invoices-PutInvoice-0_1_0-0)

```
HTTP/1.1 200 OK
{
  "status": false,
  "message": "Invoice Updated Successfully"
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Invoices-PutInvoice-0_1_0-0)
- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Invoices-PutInvoice-0_1_0-1)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "Invoice Update Fail"
}
```

```
    HTTP/1.1 409 Conflict
    {
      "status": false,
      "error": {
			"number":"The Invoice number is already in use"
		},
		"message": "The Invoice number is already in use"
    }