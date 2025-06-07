## Estimates

### Estimates - Add New Estimates

```
POST yourdomain.com/api/estimates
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
| number | Number | Mandatory. Estimates Number |
| date | Date | Mandatory. Estimates Date |
| duedate (optional) | Date | Optional. Expiry Date of Estimates |
| currency | Number | Mandatory. currency field |
| newitems | Array | Mandatory. New Items to be added |
| subtotal | Decimal | Mandatory. calculation based on item Qty, Rate and Tax |
| total | Decimal | Mandatory. calculation based on subtotal, Discount and Adjustment |
| billing\_street | String | Optional. Street Address |
| billing\_city (optional) | String | Optional. City Name for billing |
| billing\_state (optional) | String | Optional. Name of state for billing |
| billing\_zip (optional) | Number | Optional. Zip code |
| billing\_country (optional) | Number | Optional. Country code |
| shipping\_street (optional) | String | Optional. Address of shipping |
| shipping\_city (optional) | String | Optional. City name for shipping |
| shipping\_state (optional) | String | Optional. Name of state for shipping |
| shipping\_zip (optional) | Number | Optional. Zip code for shipping |
| shipping\_country (optional) | Number | Optional. Country code |
| tags (optional) | String | Optional. TAGS comma separated |
| status (optional) | Number | Optional. Status id (default status is Accepted) |
| Reference (optional) | String | Optional. Reference name |
| sale\_agent (optional) | Number | Optional. Sale Agent name |
| adminnote (optional) | String | Optional. notes by admin |
| clientnote (optional) | String | Optional. client notes |
| terms (optional) | String | Optional. Terms |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | Estimates Added Successfully |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | Estimates add fail |
| newitems\[\] | String | The Items field is required |
| number | String | The Estimates number is already in use |
| subtotal | String | The Sub Total field is required |
| total | String | The Total field is required |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Estimates-PostEstimates-0_3_0-0)

```
HTTP/1.1 200 OK
{
  "status": true,
  "message": "Estimates Added Successfully"
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Estimates-PostEstimates-0_3_0-0)
- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Estimates-PostEstimates-0_3_0-1)
- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Estimates-PostEstimates-0_3_0-2)
- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Estimates-PostEstimates-0_3_0-3)
- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Estimates-PostEstimates-0_3_0-4)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "Estimates Add Fail"
}
```

```
    HTTP/1.1 409 Conflict
    {
      "status": false,
      "error": {
			"number":"The Estimates number is already in use"
		},
		"message": "The Estimates number is already in use"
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

### Estimates - Delete Estimate

```
DELETE yourdomain.com/api/estimates/:id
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
| message | String | Estimates Deleted Successfully |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | Estimate Delete Fail |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Estimates-DeleteEstimate-0_3_0-0)

```
HTTP/1.1 200 OK
{
  "status": true,
  "message": "Estimate Deleted Successfully"
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Estimates-DeleteEstimate-0_3_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "Estimate Delete Fail"
}
```

### Estimates - Request Estimate information

```
GET yourdomain.com/api/estimates/:id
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
| Estimates | Object | information. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | No data were found. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Estimates-GetEstimate-0_3_0-0)

```
  HTTP/1.1 200 OK
  {
	    "id": "1",
	    "sent": "0",
	    "datesend": null,
	    "clientid": "1",
	    "deleted_customer_name": null,
	    "project_id": "0",
	    "number": "1",
	    "prefix": "EST-",
	    "number_format": "1",
	    "hash": "b12ae9de6471d0cf153d7846f05128af",
	    "datecreated": "2021-07-31 11:06:49",
	    "date": "2021-07-31",
	    "expirydate": "2021-08-07",
	    "currency": "1",
	    "subtotal": "1200.00",
	    "total_tax": "0.00",
	    "total": "1200.00",
	    "adjustment": "0.00",
	    "addedfrom": "1",
	    "status": "1",
	    "clientnote": "",
	    "adminnote": "",
	    "discount_percent": "0.00",
	    "discount_total": "0.00",
	    "discount_type": "",
	    "invoiceid": null,
	    "invoiced_date": null,
	    "terms": "",
	    "reference_no": "",
	    "sale_agent": "0",
	    "billing_street": "Thangadh, Gujarat, India<br />\r\nShipping",
	    "billing_city": "Thangadh",
	    "billing_state": "Gujarat",
	    "billing_zip": "363630",
	    "billing_country": "102",
	    "shipping_street": "Thangadh, Gujarat, India<br />\r\nShipping",
	    "shipping_city": "Thangadh",
	    "shipping_state": "Gujarat",
	    "shipping_zip": "363630",
	    "shipping_country": "102",
	    "include_shipping": "1",
	    "show_shipping_on_estimate": "1",
	    "show_quantity_as": "1",
	    "pipeline_order": "0",
	    "is_expiry_notified": "0",
	    "acceptance_firstname": null,
	    "acceptance_lastname": null,
	    "acceptance_email": null,
	    "acceptance_date": null,
	    "acceptance_ip": null,
	    "signature": null,
	    "short_link": null,
	    "symbol": "$",
	    "name": "USD",
	    "decimal_separator": ".",
	    "thousand_separator": ",",
	    "placement": "before",
	    "isdefault": "1",
	    "currencyid": "1",
	    "currency_name": "USD",
	    "attachments": [],
	    "visible_attachments_to_customer_found": false,
	    "items": [\
	        {\
	            "id": "2",\
	            "rel_id": "1",\
	            "rel_type": "estimate",\
	            "description": "test",\
	            "long_description": "test",\
	            "qty": "1.00",\
	            "rate": "1200.00",\
	            "unit": "1",\
	            "item_order": "1"\
	        }\
	    ],
	    "client": {
	        "userid": "1",
	        "company": "test",
	        "vat": "",
	        "phonenumber": "01324568903",
	        "country": "102",
	        "city": "test",
	        "zip": "3000",
	        "state": "Test",
	        "address": "Test",
	        "website": "",
	        "datecreated": "2021-07-30 16:29:46",
	        "active": "1",
	        "leadid": null,
	        "billing_street": "Test",
	        "billing_city": "Test",
	        "billing_state": "Test",
	        "billing_zip": "3000",
	        "billing_country": "102",
	        "shipping_street": "Test",
	        "shipping_city": "Test",
	        "shipping_state": "Test",
	        "shipping_zip": "3000",
	        "shipping_country": "102",
	        "longitude": null,
	        "latitude": null,
	        "default_language": "",
	        "default_currency": "0",
	        "show_primary_contact": "0",
	        "stripe_id": null,
	        "registration_confirmed": "1",
	        "addedfrom": "1"
	    },
	    "scheduled_email": null,
	    "customfields": []
	}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Estimates-GetEstimate-0_3_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "No data were found"
}
```

### Estimates - Search Estimate information

```
GET yourdomain.com/api/estimates/search/:keysearch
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
| Estimate | Object | Information. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | No data were found. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Estimates-GetEstimateSearch-0_3_0-0)

```
HTTP/1.1 200 OK
 {
    "id": "2",
    "sent": "0",
    "datesend": null,
    "clientid": "1",
    "deleted_customer_name": null,
    "project_id": "0",
    "number": "2",
    "prefix": "EST-",
    "number_format": "1",
    "hash": "ac754972999f948ade369c70bb44d696",
    "datecreated": "2021-07-30 16:29:46",
    "date": "2021-08-01",
    "expirydate": "2021-08-08",
    "currency": "1",
    "subtotal": "1200.00",
    "total_tax": "0.00",
    "total": "1200.00",
    "adjustment": "0.00",
    "addedfrom": "1",
    "status": "1",
    "clientnote": "",
    "adminnote": "adminnote",
    "discount_percent": "0.00",
    "discount_total": "0.00",
    "discount_type": "",
    "invoiceid": null,
    "invoiced_date": null,
    "terms": "",
    "reference_no": "",
    "sale_agent": "0",
    "billing_street": "Test",
    "billing_city": "Test",
    "billing_state": "Test",
    "billing_zip": "3000",
    "billing_country": "102",
    "shipping_street": "Test",
    "shipping_city": "Test",
    "shipping_state": "Test",
    "shipping_zip": "3000",
    "shipping_country": "102",
    "include_shipping": "1",
    "show_shipping_on_estimate": "1",
    "show_quantity_as": "1",
    "pipeline_order": "0",
    "is_expiry_notified": "0",
    "acceptance_firstname": null,
    "acceptance_lastname": null,
    "acceptance_email": null,
    "acceptance_date": null,
    "acceptance_ip": null,
    "signature": null,
    "short_link": null,
    "userid": "1",
    "company": "test",
    "vat": "",
    "phonenumber": "01324568903",
    "country": "102",
    "city": "Test",
    "zip": "3000",
    "state": "Test",
    "address": "Test",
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
    "estimateid": "2",
   "customfields": []
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Estimates-GetEstimateSearch-0_3_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "No Data Were Found"
}
```

### Estimates - Update a estimate

```
PUT yourdomain.com/api/estimates/:id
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
| clientid | String | Mandatory. Customer. |
| billing\_street | String | Mandatory. Street Address |
| billing\_city (optional) | String | Optional. City Name for billing |
| billing\_state (optional) | String | Optional. Name of state for billing |
| billing\_zip (optional) | Number | Optional. Zip code |
| billing\_country (optional) | Number | Optional. Country code |
| include\_shipping (optional) | boolean | Optional. set yes if you want add Shipping Address<br>Default value: `no` |
| show\_shipping\_on\_estimate (optional) | boolean | Optional. Shows shipping details in estimate. |
| shipping\_street (optional) | String | Optional. Address of shipping |
| shipping\_city (optional) | String | Optional. City name for shipping |
| shipping\_state (optional) | String | Optional. Name of state for shipping |
| shipping\_zip (optional) | Number | Optional. Zip code for shipping |
| shipping\_country (optional) | Number | Optional. Country code |
| number | Number | Mandatory. Estimate Number |
| date | Date | Mandatory. Estimate Date |
| expirydate (optional) | Date | Optional. Expiry Date of Estimate |
| tags (optional) | String | Optional. TAGS comma separated |
| currency | Number | Mandatory. currency field |
| status | Number | Mandatory. Estimate Status(eg. Draft, Sent) |
| reference\_no (optional) | String | Optional. Reference # |
| sale\_agent (optional) | Number | Optional. Sale Agent name |
| discount\_type (optional) | String | Optional. before\_tax / after\_tax discount type |
| adminnote (optional) | String | Optional. notes by admin |
| items (optional) | Array | Mandatory. Existing items with Id |
| removed\_items (optional) | Array | Optional. Items to be removed |
| newitems (optional) | Array | Optional. New Items to be added |
| subtotal | Decimal | Mandatory. calculation based on item Qty, Rate and Tax |
| total | Decimal | Mandatory. calculation based on subtotal, Discount and Adjustment |
| clientnote (optional) | String | Optional. client notes |
| terms (optional) | String | Optional. Terms |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| number | String | The Estimate number is already in use |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Estimates-PutEstimate-0_3_0-0)

```
HTTP/1.1 200 OK
{
  "status": false,
  "message": "Estimate Updated Successfully"
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Estimates-PutEstimate-0_3_0-0)
- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Estimates-PutEstimate-0_3_0-1)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "Estimate Update Fail"
}
```

```
    HTTP/1.1 409 Conflict
    {
      "status": false,
      "error": {
			"number":"The Estimate number is already in use"
		},
		"message": "The Estimate number is already in use"
    }