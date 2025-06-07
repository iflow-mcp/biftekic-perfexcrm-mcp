## Credit Notes

### Credit\_Notes - Add New Credit Notes

```
POST yourdomain.com/api/credit_notes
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
| date | Date | Mandatory. Credit Note Date |
| number | Number | Mandatory. Credit Note Number |
| currency | Number | Mandatory. currency field |
| newitems | Array | Mandatory. New Items to be added |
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
| discount\_type (optional) | String | Optional. before\_tax / after\_tax discount type |
| Admin (optional) | String | Note\] Optional. Admin Note |
| subtotal | Decimal | Mandatory. calculation based on item Qty, Rate and Tax |
| total | Decimal | Mandatory. calculation based on subtotal, Discount and |
| clientnote (optional) | String | Optional. client notes |
| terms (optional) | String | Optional. Terms |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | Credit Note Added Successfully |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | Credit Note add fail |
| newitems\[\] | String | The Items field is required |
| number | String | The Credit Note number is already in use |
| subtotal | String | The Sub Total field is required |
| total | String | The Total field is required |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Credit_Notes-PostCredit_notes-0_3_0-0)

```
HTTP/1.1 200 OK
{
  "status": true,
  "message": "Credit Note Added Successfully"
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Credit_Notes-PostCredit_notes-0_3_0-0)
- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Credit_Notes-PostCredit_notes-0_3_0-1)
- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Credit_Notes-PostCredit_notes-0_3_0-2)
- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Credit_Notes-PostCredit_notes-0_3_0-3)
- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Credit_Notes-PostCredit_notes-0_3_0-4)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "Credit Note Add Fail"
}
```

```
    HTTP/1.1 409 Conflict
    {
      "status": false,
      "error": {
			"number":"The Credit Note number is already in use"
		},
		"message": "The Credit Note number is already in use"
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

### Credit\_Notes - Delete Credit Note

```
DELETE yourdomain.com/api/credit_notes/:id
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
| message | String | Credit Note Deleted Successfully |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | Credit Note Delete Fail |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Credit_Notes-DeleteCreditNote-0_3_0-0)

```
HTTP/1.1 200 OK
{
  "status": true,
  "message": "Credit Note Deleted Successfully"
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Credit_Notes-DeleteCreditNote-0_3_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "Credit Note Delete Fail"
}
```

### Credit\_Notes - Request Credit notes information

```
GET yourdomain.com/api/credit_notes/:id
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
| Credit | Object | notes information. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | No data were found. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Credit_Notes-GetCreditNotes-0_3_0-0)

```
    HTTP/1.1 200 OK
    {
	        "id": "2",
	        "clientid": "1",
	        "deleted_customer_name": null,
	        "number": "2",
        "prefix": "CN-",
	        "number_format": "1",
	        "datecreated": "2021-07-30 16:29:46",
	        "date": "2021-08-02",
	        "adminnote": "adminnote2",
        "terms": "",
	        "clientnote": "",
	        "currency": "1",
	        "subtotal": "1200.00",
	        "total_tax": "0.00",
	        "total": "1200.00",
	        "adjustment": "0.00",
	        "addedfrom": "1",
	        "status": "1",
	        "project_id": "0",
	        "discount_percent": "0.00",
	        "discount_total": "0.00",
	        "discount_type": "",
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
	        "show_shipping_on_credit_note": "1",
	        "show_quantity_as": "1",
	        "reference_no": "",
	        "userid": "1",
	        "company": "Test",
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
	        "credit_note_id": "2",
	        "customfields": []
	    }
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Credit_Notes-GetCreditNotes-0_3_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "No data were found"
}
```

### Credit\_Notes - Search credit notes item information

```
GET yourdomain.com/api/credit_notes/search/:keysearch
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
| credit | Object | notes Information |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Credit_Notes-GetCreditNotesSearch-0_3_0-0)

```
	HTTP/1.1 200 OK
    {
	        "id": "2",
	        "clientid": "1",
	        "deleted_customer_name": null,
	        "number": "2",
        "prefix": "CN-",
	        "number_format": "1",
	        "datecreated": "2021-07-30 16:29:46",
	        "date": "2021-08-02",
	        "adminnote": "adminnote2",
        "terms": "",
	        "clientnote": "",
	        "currency": "1",
	        "subtotal": "1200.00",
	        "total_tax": "0.00",
	        "total": "1200.00",
	        "adjustment": "0.00",
	        "addedfrom": "1",
	        "status": "1",
	        "project_id": "0",
	        "discount_percent": "0.00",
	        "discount_total": "0.00",
	        "discount_type": "",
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
	        "show_shipping_on_credit_note": "1",
	        "show_quantity_as": "1",
	        "reference_no": "",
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
	        "credit_note_id": "2",
	        "customfields": []
	    }
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Credit_Notes-GetCreditNotesSearch-0_3_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "No data were found"
}
```

### Credit\_Notes - Update a Credit Note

```
PUT yourdomain.com/api/credit_notes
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
| date | Date | Mandatory. Credit Note Date |
| number | Number | Mandatory. Credit Note Number |
| currency | Number | Mandatory. currency field |
| newitems | Array | Mandatory. New Items to be added |
| items | Array | Mandatory. Existing items with Id |
| removed\_items | Array | Optional. Items to be removed |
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
| discount\_type (optional) | String | Optional. before\_tax / after\_tax discount type |
| Admin (optional) | String | Note\] Optional. Admin Note |
| subtotal | Decimal | Mandatory. calculation based on item Qty, Rate and Tax |
| total | Decimal | Mandatory. calculation based on subtotal, Discount and |
| clientnote (optional) | String | Optional. client notes |
| terms (optional) | String | Optional. Terms |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | Credit Note Updated Successfully |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | Credit Note Update Fail |
| newitems\[\] | String | The Items field is required |
| number | String | The Credit Note number is already in use |
| subtotal | String | The Sub Total field is required |
| total | String | The Total field is required |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Credit_Notes-PutCredit_notes-0_3_0-0)

```
HTTP/1.1 200 OK
{
  "status": true,
  "message": "Credit Note Updated Successfully"
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Credit_Notes-PutCredit_notes-0_3_0-0)
- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Credit_Notes-PutCredit_notes-0_3_0-1)
- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Credit_Notes-PutCredit_notes-0_3_0-2)
- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Credit_Notes-PutCredit_notes-0_3_0-3)
- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Credit_Notes-PutCredit_notes-0_3_0-4)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "Credit Note Update Fail"
}
```

```
    HTTP/1.1 409 Conflict
    {
      "status": false,
      "error": {
			"number":"The Credit Note number is already in use"
		},
		"message": "The Credit Note number is already in use"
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