## Custom Fields

### Custom\_Fields - Add Custom Fields

Submit URL for POST request of the custom fields remains the same for each endpoint (ie `api/contacts` for Contacts endpoint, `api/invoices` for Invoices endpoint, etc..)

## In this example, we will use the following form data which corresponds to the following custom field types:

`custom_fields[invoice][1]` = **Input Type**

`custom_fields[invoice][2]` = **Number**

`custom_fields[invoice][3]` = **Textarea**

`custom_fields[invoice][4]` = **Radio**

`custom_fields[invoice][5]` = **Checkbox**

`custom_fields[invoice][6]` = **Multiselect**

`custom_fields[invoice][7]` = **Date**

`custom_fields[invoice][8]` = **Datetime**

`custom_fields[invoice][9]` = **Color**

`custom_fields[invoice][10]` = **Link**

```
POST yourdomain.com/N/A
```

#### Parameter

json

| Field | Type | Description |
| --- | --- | --- |
| custom\_fields\[customFieldType\] | string/array | Custom Field Key should be same as `field_name` returned from **Search custom field values' information** |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Custom_Fields-PostActionExample-0_2_0-0)

```
HTTP/1.1 200 OK
 Same as Original request
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Custom_Fields-PostActionExample-0_2_0-0)

```
HTTP/1.1 404 Not Found
Same as Original request
```

### Custom\_Fields - Delete Custom Fields

To remove particular custom field value you can use **Update** action and an **empty** value in the custom field.

Note: When you delete any record the corresponding custom field data will be **automatically deleted**.

```
DELETE yourdomain.com/N/A
```

### Custom\_Fields - Request Custom Fields

Custom fields' data will be returned combined with other request's information during the initial GET request of each available endpoint (Contacts, Invoices etc) with their respective `label` and `value` key

```
GET yourdomain.com/N/A
```

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Custom_Fields-GetActionExample-0_2_0-0)

```
HTTP/1.1 200 OK
    {
        "id": "1",
        "sent": "0",
        "datesend": null,
        "clientid": "1",
        "deleted_customer_name": null,
        "number": "10",
        "prefix": "INV-",
        "number_format": "1",
        "datecreated": "2021-05-14 00:44:52",
        "date": "2021-08-28",
        "duedate": "2021-09-27",
        "currency": "1",
        "subtotal": "110.00",
        "total_tax": "0.00",
        "total": "110.00",
        "adjustment": "0.00",
        "addedfrom": "0",
        "hash": "4222d2f53404324ea73535d3c0f2c3f0",
        "status": "1",
        "clientnote": "",
        "adminnote": "",
        "last_overdue_reminder": null,
        "cancel_overdue_reminders": "1",
        "allowed_payment_modes": "a:2:{i:0;s:1:\"1\";i:1;s:1:\"2\";}",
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
        "billing_street": "billing address",
        "billing_city": "billing city name",
        "billing_state": "billing state name",
        "billing_zip": "billing zip code",
        "billing_country": "0",
        "shipping_street": "shipping address",
        "shipping_city": "city name",
        "shipping_state": "state name",
        "shipping_zip": "zip code",
        "shipping_country": "0",
        "include_shipping": "1",
        "show_shipping_on_invoice": "1",
        "show_quantity_as": "1",
        "project_id": "0",
        "subscription_id": "0",
        "short_link": null,
        "symbol": "$",
        "name": "USD",
        "decimal_separator": ".",
        "thousand_separator": ",",
        "placement": "before",
        "isdefault": "1",
        "currencyid": "1",
        "currency_name": "USD",
        "total_left_to_pay": "110.00",
        "items": [\
            {\
                "id": "1",\
                "rel_id": "1",\
                "rel_type": "invoice",\
                "description": "item description",\
                "long_description": "item long description",\
                "qty": "1.00",\
                "rate": "10.00",\
                "unit": "1",\
                "item_order": "1",\
                "customfields": [\
                    {\
                        "label": "Input 1",\
                        "value": "test 12 item 1"\
                    },\
                    {\
                        "label": "Number 1",\
                        "value": "10"\
                    },\
                    {\
                        "label": "Textarea 1",\
                        "value": "Lorem Ipsum is simply dummy text of the printing and typesetting industry"\
                    },\
                    {\
                        "label": "Select 1",\
                        "value": "Option 1"\
                    },\
                    {\
                        "label": "Multiselect 1",\
                        "value": "Option 1, Option 2"\
                    },\
                    {\
                        "label": "Checkbox 1",\
                        "value": "Option 1, Option 3"\
                    },\
                    {\
                        "label": "Datepicker 1",\
                        "value": "2021-05-06"\
                    },\
                    {\
                        "label": "Datetime Picker 1",\
                        "value": "2021-05-06 00:23:25"\
                    },\
                    {\
                        "label": "Colorpicker 1",\
                        "value": "#ffffff"\
                    },\
                    {\
                        "label": "Hyperlink 1",\
                        "value": "<a>Link</a>"\
                    }\
                ]\
            },\
            {\
                "id": "2",\
                "rel_id": "1",\
                "rel_type": "invoice",\
                "description": "updated item 2 description",\
                "long_description": "updated item 2 logn description",\
                "qty": "1.00",\
                "rate": "100.00",\
                "unit": "",\
                "item_order": "2",\
                "customfields": [\
                    {\
                        "label": "Input 1",\
                        "value": "test 12 item 2"\
                    },\
                    {\
                        "label": "Number 1",\
                        "value": "10"\
                    },\
                    {\
                        "label": "Textarea 1",\
                        "value": "Lorem Ipsum is simply dummy text of the printing and typesetting industry"\
                    },\
                    {\
                        "label": "Select 1",\
                        "value": "Option 1"\
                    },\
                    {\
                        "label": "Multiselect 1",\
                        "value": "Option 1, Option 2"\
                    },\
                    {\
                        "label": "Checkbox 1",\
                        "value": "Option 1, Option 3"\
                    },\
                    {\
                        "label": "Datepicker 1",\
                        "value": "2021-05-06"\
                    },\
                    {\
                        "label": "Datetime Picker 1",\
                        "value": "2021-05-06 00:23:25"\
                    },\
                    {\
                        "label": "Colorpicker 1",\
                        "value": "#ffffff"\
                    },\
                    {\
                        "label": "Hyperlink 1",\
                        "value": "<a>Link</a>"\
                    }\
                ]\
            }\
        ],
        "attachments": [],
        "visible_attachments_to_customer_found": false,
        "client": {
            "userid": "1",
            "company": "updated company",
            "vat": "",
            "phonenumber": "",
            "country": "0",
            "city": "",
            "zip": "",
            "state": "",
            "address": "",
            "website": "",
            "datecreated": "2021-05-14 00:15:06",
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
            "addedfrom": "0"
        },
        "payments": [],
        "scheduled_email": null,
        "customfields": [\
            {\
                "label": "Input 1",\
                "value": "test 12"\
            },\
            {\
                "label": "Number 1",\
                "value": "10"\
            },\
            {\
                "label": "Textarea 1",\
                "value": "Lorem Ipsum is simply dummy text of the printing and typesetting industry"\
            },\
            {\
                "label": "Select 1",\
                "value": "Option 1"\
            },\
            {\
                "label": "Multiselect 1",\
                "value": "Option 1, Option 2"\
            },\
            {\
                "label": "Checkbox 1",\
                "value": "Option 1, Option 3"\
            },\
            {\
                "label": "Datepicker 1",\
                "value": "2021-05-06"\
            },\
            {\
                "label": "Datetime Picker 1",\
                "value": "2021-05-06 00:23:25"\
            },\
            {\
                "label": "Colorpicker 1",\
                "value": "#ffffff"\
            },\
            {\
                "label": "Hyperlink 1",\
                "value": "<a>Link</a>"\
            }\
        ]
    }
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Custom_Fields-GetActionExample-0_2_0-0)

```
HTTP/1.1 404 Not Found
Same as Original request
```

### Custom\_Fields - Request Values of Custom Fields

```
GET yourdomain.com/api/custom_fields/:FieldBelongsto/:id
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
| FieldBelongsto | string | Belongs to Mandatory Field Belongs to.<br>Allowed values:<br>`<br>"Company"`, <br>`<br>"Leads"`, <br>`<br>"Customers"`, <br>`<br>"Contacts"`, <br>`<br>"Staff"`, <br>`<br>"Contracts"`, <br>`<br>"Tasks"`, <br>`<br>"Expenses"`, <br>`<br>"Invoice"`, <br>`<br>"Items"`, <br>`<br>"Note"`, <br>`<br>"Estimate"`, <br>`<br>"Contract"`, <br>`<br>"Proposal"`, <br>`<br>"Projects"`, <br>`<br>"Tickets"` |
| id (optional) | Number | Optional unique ID. |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| Custom | Object | Custom Fields information with values. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | No data were found. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Custom_Fields-GetCustomFieldswithValue-0_2_0-0)

```
  HTTP/1.1 200 OK
[\
    {\
        "field_name": "custom_fields[invoice][1]",\
        "custom_field_id": "1",\
        "label": "Input 1",\
        "required": "0",\
        "type": "input",\
        "value": "input1 data"\
    },\
    {\
        "field_name": "custom_fields[invoice][2]",\
        "custom_field_id": "2",\
        "label": "Number 1",\
        "required": "0",\
        "type": "number",\
        "value": "12"\
    },\
    {\
        "field_name": "custom_fields[invoice][3]",\
        "custom_field_id": "3",\
        "label": "Textarea 1",\
        "required": "0",\
        "type": "textarea",\
        "value": "textarea content"\
    },\
    {\
        "field_name": "custom_fields[invoice][4]",\
        "custom_field_id": "4",\
        "label": "Select 1",\
        "required": "0",\
        "type": "select",\
        "value": "[\"Option 1\"]",\
        "options": "[\"Option 1\",\"Option 2\",\"Option 3\"]"\
    },\
    {\
        "field_name": "custom_fields[invoice][5]",\
        "custom_field_id": "5",\
        "label": "Multiselect 1",\
        "required": "0",\
        "type": "multiselect",\
        "value": "[\"Option 1\",\" Option 2\"]",\
        "options": "[\"Option 1\",\"Option 2\",\"Option 3\"]"\
    },\
    {\
        "field_name": "custom_fields[invoice][6]",\
        "custom_field_id": "6",\
        "label": "Checkbox 1",\
        "required": "0",\
        "type": "checkbox",\
        "value": "[\"Option 1\",\" Option 2\"]",\
        "options": "[\"Option 1\",\"Option 2\",\"Option 3\"]"\
    },\
    {\
        "field_name": "custom_fields[invoice][7]",\
        "custom_field_id": "7",\
        "label": "Datepicker 1",\
        "required": "0",\
        "type": "date_picker",\
        "value": "2021-05-16"\
    },\
    {\
        "field_name": "custom_fields[invoice][8]",\
        "custom_field_id": "8",\
        "label": "Datetime Picker 1",\
        "required": "0",\
        "type": "date_picker_time",\
        "value": "2021-05-25 23:06:00"\
    },\
    {\
        "field_name": "custom_fields[invoice][9]",\
        "custom_field_id": "9",\
        "label": "Colorpicker 1",\
        "required": "0",\
        "type": "colorpicker",\
        "value": "#8f1b1b"\
    },\
    {\
        "field_name": "custom_fields[invoice][10]",\
        "custom_field_id": "10",\
        "label": "Hyperlink 1",\
        "required": "0",\
        "type": "link",\
        "value": "<a href=\"https://google.com\" target=\"_blank\">google</a>"\
    }\
]
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Custom_Fields-GetCustomFieldswithValue-0_2_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "No data were found"
}
```

### Custom\_Fields - Search custom field values' information

Custom fields' data will be returned combined with other request's information during the initial SEARCH request of each available endpoint (Contacts, Invoices etc) with their respective `label` and `value` key

```
GET yourdomain.com/N/A
```

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Custom_Fields-SearchActionExample-0_2_0-0)

```
HTTP/1.1 200 OK
    [\
        {\
            "id": "1",\
            "sent": "0",\
            "datesend": null,\
            "clientid": "1",\
            "deleted_customer_name": null,\
            "number": "10",\
            "prefix": "INV-",\
            "number_format": "1",\
            "datecreated": "2021-05-14 00:15:06",\
            "date": "2021-08-28",\
            "duedate": "2021-09-27",\
            "currency": "1",\
            "subtotal": "110.00",\
            "total_tax": "0.00",\
            "total": "110.00",\
            "adjustment": "0.00",\
            "addedfrom": "0",\
            "hash": "4222d2f53404324ea73535d3c0f2c3f0",\
            "status": "1",\
            "clientnote": "",\
            "adminnote": "",\
            "last_overdue_reminder": null,\
            "cancel_overdue_reminders": "1",\
            "allowed_payment_modes": "a:2:{i:0;s:1:\"1\";i:1;s:1:\"2\";}",\
            "token": null,\
            "discount_percent": "0.00",\
            "discount_total": "0.00",\
            "discount_type": "",\
            "recurring": "0",\
            "recurring_type": null,\
            "custom_recurring": "0",\
            "cycles": "0",\
            "total_cycles": "0",\
            "is_recurring_from": null,\
            "last_recurring_date": null,\
            "terms": "",\
            "sale_agent": "0",\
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
            "include_shipping": "1",\
            "show_shipping_on_invoice": "1",\
            "show_quantity_as": "1",\
            "project_id": "0",\
            "subscription_id": "0",\
            "short_link": null,\
            "userid": "1",\
            "company": "updated company",\
            "vat": "",\
            "phonenumber": "",\
            "country": "0",\
            "city": "",\
            "zip": "",\
            "state": "",\
            "address": "",\
            "website": "",\
            "active": "1",\
            "leadid": null,\
            "longitude": null,\
            "latitude": null,\
            "default_language": "",\
            "default_currency": "0",\
            "show_primary_contact": "0",\
            "stripe_id": null,\
            "registration_confirmed": "1",\
            "invoiceid": "1",\
            "customfields": [\
                {\
                    "label": "Input 1",\
                    "value": "test 12"\
                },\
                {\
                    "label": "Number 1",\
                    "value": "10"\
                },\
                {\
                    "label": "Textarea 1",\
                    "value": "Lorem Ipsum is simply dummy text of the printing and typesetting industry"\
                },\
                {\
                    "label": "Select 1",\
                    "value": "Option 1"\
                },\
                {\
                    "label": "Multiselect 1",\
                    "value": "Option 1, Option 2"\
                },\
                {\
                    "label": "Checkbox 1",\
                    "value": "Option 1, Option 3"\
                },\
                {\
                    "label": "Datepicker 1",\
                    "value": "2021-05-06"\
                },\
                {\
                    "label": "Datetime Picker 1",\
                    "value": "2021-05-06 00:23:25"\
                },\
                {\
                    "label": "Colorpicker 1",\
                    "value": "#ffffff"\
                },\
                {\
                    "label": "Hyperlink 1",\
                    "value": "<a>Link</a>"\
                }\
            ]\
        },\
        {\
            "id": "2",\
            "sent": "0",\
            "datesend": null,\
            "clientid": "1",\
            "deleted_customer_name": null,\
            "number": "4",\
            "prefix": "INV-",\
            "number_format": "1",\
            "datecreated": "2021-05-14 00:15:06",\
            "date": "2021-05-28",\
            "duedate": "2021-06-27",\
            "currency": "1",\
            "subtotal": "110.00",\
            "total_tax": "0.00",\
            "total": "110.00",\
            "adjustment": "0.00",\
            "addedfrom": "0",\
            "hash": "630f8cc7ed2e6a70c4113ab24041bdf5",\
            "status": "6",\
            "clientnote": "",\
            "adminnote": "",\
            "last_overdue_reminder": null,\
            "cancel_overdue_reminders": "1",\
            "allowed_payment_modes": "a:2:{i:0;s:1:\"1\";i:1;s:1:\"2\";}",\
            "token": null,\
            "discount_percent": "0.00",\
            "discount_total": "0.00",\
            "discount_type": "",\
            "recurring": "0",\
            "recurring_type": null,\
            "custom_recurring": "0",\
            "cycles": "0",\
            "total_cycles": "0",\
            "is_recurring_from": null,\
            "last_recurring_date": null,\
            "terms": "",\
            "sale_agent": "0",\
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
            "include_shipping": "1",\
            "show_shipping_on_invoice": "1",\
            "show_quantity_as": "1",\
            "project_id": "0",\
            "subscription_id": "0",\
            "short_link": null,\
            "userid": "1",\
            "company": "updated company",\
            "vat": "",\
            "phonenumber": "",\
            "country": "0",\
            "city": "",\
            "zip": "",\
            "state": "",\
            "address": "",\
            "website": "",\
            "active": "1",\
            "leadid": null,\
            "longitude": null,\
            "latitude": null,\
            "default_language": "",\
            "default_currency": "0",\
            "show_primary_contact": "0",\
            "stripe_id": null,\
            "registration_confirmed": "1",\
            "invoiceid": "2",\
            "customfields": [\
                {\
                    "label": "Input 1",\
                    "value": "test 12"\
                },\
                {\
                    "label": "Number 1",\
                    "value": "10"\
                },\
                {\
                    "label": "Textarea 1",\
                    "value": "Lorem Ipsum is simply dummy text of the printing and typesetting industry"\
                },\
                {\
                    "label": "Select 1",\
                    "value": "Option 1"\
                },\
                {\
                    "label": "Multiselect 1",\
                    "value": "Option 1, Option 2"\
                },\
                {\
                    "label": "Checkbox 1",\
                    "value": "Option 1, Option 3"\
                },\
                {\
                    "label": "Datepicker 1",\
                    "value": "2021-05-06"\
                },\
                {\
                    "label": "Datetime Picker 1",\
                    "value": "2021-05-06 00:23:25"\
                },\
                {\
                    "label": "Colorpicker 1",\
                    "value": "#ffffff"\
                },\
                {\
                    "label": "Hyperlink 1",\
                    "value": "<a>Link</a>"\
                }\
            ]\
        }\
    ]
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Custom_Fields-SearchActionExample-0_2_0-0)

```
HTTP/1.1 404 Not Found
Same as Original request
```

### Custom\_Fields - Update Custom Fields

Submit URL for PUT request of the custom fields remains the same for each endpoint (ie `api/contacts` for Contacts endpoint, `api/invoices` for Invoices endpoint, etc..)

## In this example, we will use the following form data which corresponds to the following custom field types:

`custom_fields[invoice][1]` = **Input Type**

`custom_fields[invoice][2]` = **Number**

`custom_fields[invoice][3]` = **Textarea**

`custom_fields[invoice][4]` = **Radio**

`custom_fields[invoice][5]` = **Checkbox**

`custom_fields[invoice][6]` = **Multiselect**

`custom_fields[invoice][7]` = **Date**

`custom_fields[invoice][8]` = **Datetime**

`custom_fields[invoice][9]` = **Color**

`custom_fields[invoice][10]` = **Link**

```
PUT yourdomain.com/N/A
```

#### Parameter

json

| Field | Type | Description |
| --- | --- | --- |
| custom\_fields\[customFieldType\] | string/array | Custom Field JSON should be same as below with `field_name` and `custom_field_id` returned from **Search custom field values' information** |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Custom_Fields-PutActionExample-0_2_0-0)

```
HTTP/1.1 200 OK
 Same as Original request
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Custom_Fields-PutActionExample-0_2_0-0)

```
HTTP/1.1 404 Not Found
Same as Original request