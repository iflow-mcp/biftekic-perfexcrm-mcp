## Contacts

### Contacts - Add New Contact

```
POST yourdomain.com/api/contacts/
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
| customer\_id | Number | Mandatory Customer id. |
| firstname | String | Mandatory First Name |
| lastname | String | Mandatory Last Name |
| email | String | Mandatory E-mail |
| title (optional) | String | Optional Position |
| phonenumber (optional) | String | Optional Phone Number |
| direction (optional) | String | Optional Direction (rtl or ltr)<br>Default value: `rtl` |
| password (optional) | String | Optional password (only required if you pass send\_set\_password\_email parameter) |
| is\_primary (optional) | String | Optional Primary Contact (set on or don't pass it)<br>Default value: `on` |
| donotsendwelcomeemail (optional) | String | Optional Do Not Send Welcome Email (set on or don't pass it) |
| send\_set\_password\_email (optional) | String | Optional Send Set Password Email (set on or don't pass it) |
| permissions (optional) | Array | Optional Permissions for this contact(\["1", "2", "3", "4", "5", "6" \])<br>\[<br>"1", // Invoices permission<br>"2", // Estimates permission<br>"3", // Contracts permission<br>"4", // Proposals permission<br>"5", // Support permission<br>"6" // Projects permission<br>\] |
| invoice\_emails (optional) | String | Optional E-Mail Notification for Invoices (set value same as name or don't pass it)<br>Default value: `invoice_emails` |
| estimate\_emails (optional) | String | Optional E-Mail Notification for Estimate (set value same as name or don't pass it)<br>Default value: `estimate_emails` |
| credit\_note\_emails (optional) | String | Optional E-Mail Notification for Credit Note (set value same as name or don't pass it)<br>Default value: `credit_note_emails` |
| project\_emails (optional) | String | Optional E-Mail Notification for Project (set value same as name or don't pass it)<br>Default value: `project_emails` |
| ticket\_emails (optional) | String | Optional E-Mail Notification for Tickets (set value same as name or don't pass it)<br>Default value: `ticket_emails` |
| task\_emails (optional) | String | Optional E-Mail Notification for Task (set value same as name or don't pass it)<br>Default value: `task_emails` |
| contract\_emails (optional) | String | Optional E-Mail Notification for Contract (set value same as name or don't pass it)<br>Default value: `contract_emails` |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | Contact added successfully. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status |
| message | String | Contact add fail |
| email | String | This Email is already exists |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Contacts-PostContact-0_1_0-0)

```
HTTP/1.1 200 OK
{
  "status": true,
  "message": "Contact added successfully"
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Contacts-PostContact-0_1_0-0)
- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Contacts-PostContact-0_1_0-1)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "Contact add fail"
}
```

```
    HTTP/1.1 409 Conflict
    {
      "status": false,
      "error": {
			"email":"This Email is already exists"
		},
		"message": "This Email is already exists"
    }
```

### Contacts - Delete Contact

```
DELETE yourdomain.com/api/delete/contacts/:id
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
| customer\_id | Number | unique Customer id |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| status | String | Request status. |
| message | String | Contact Deleted Successfully |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status |
| message | String | Contact Delete Fail |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Contacts-DeleteContact-0_1_0-0)

```
HTTP/1.1 200 OK
{
  "status": true,
  "message": "Contact Deleted Successfully"
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Contacts-DeleteContact-0_1_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "Contact Delete Fail"
}
```

### Contacts - List all Contacts of a Customer

```
GET yourdomain.com/api/contacts/:customer_id/:contact_id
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
| customer\_id | Number | Mandatory Customer unique ID |
| contact\_id | Number | Optional Contact unique ID <br>_Note : if you don't pass Contact id then it will list all contacts of the customer_ |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| Contact | Object | Contact information |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status |
| message | String | No data were found |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Contacts-GetContact-0_1_0-0)

```
    HTTP/1.1 200 OK
	{
		"id": "6",
		"userid": "1",
		"company": "xyz",
		"vat": "",
		"phonenumber": "1234567890",
		"country": "0",
		"city": "",
		"zip": "360005",
		"state": "",
		"address": "",
		"website": "",
		"datecreated": "2020-08-19 20:07:49",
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
	}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Contacts-GetContact-0_1_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "No data were found"
}
```

### Contacts - Search Contact Information

```
GET yourdomain.com/api/contacts/search/:keysearch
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
| Contact | Object | Contact information |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status |
| message | String | No data were found |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Contacts-GetContactSearch-0_1_0-0)

```
 HTTP/1.1 200 OK
 {
    "id": "8",
    "userid": "1",
    "is_primary": "0",
    "firstname": "chirag",
    "lastname": "jagani",
    "email": "useremail@gmail.com",
    "phonenumber": "",
    "title": null,
    "datecreated": "2020-05-19 20:07:49",
    "password": "$2a$08$6DLJFalqvJGVymCwW2ppNe9HOG5YUP04vzthXZjOFFUQknxfG6QHe",
    "new_pass_key": null,
    "new_pass_key_requested": null,
    "email_verified_at": "2020-08-28 21:36:06",
    "email_verification_key": null,
    "email_verification_sent_at": null,
    "last_ip": null,
    "last_login": null,
    "last_password_change": null,
    "active": "1",
    "profile_image": null,
    "direction": null,
    "invoice_emails": "0",
    "estimate_emails": "0",
    "credit_note_emails": "0",
    "contract_emails": "0",
    "task_emails": "0",
    "project_emails": "0",
    "ticket_emails": "0",
    "company": "trueline",
    "vat": "",
    "country": "0",
    "city": "",
    "zip": "",
    "state": "",
    "address": "",
    "website": "",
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
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Contacts-GetContactSearch-0_1_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "No data were found"
}
```

### Contacts - Update Contact Information

```
PUT yourdomain.com/api/contacts/:id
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
| id | Number | Mandatory Customer Contact id. |
| firstname | String | Mandatory First Name |
| lastname | String | Mandatory Last Name |
| email | String | Mandatory E-mail |
| title (optional) | String | Optional Position |
| phonenumber (optional) | String | Optional Phone Number |
| direction (optional) | String | Optional Direction (rtl or ltr)<br>Default value: `rtl` |
| password (optional) | String | Optional password (only required if you pass send\_set\_password\_email parameter) |
| is\_primary (optional) | String | Optional Primary Contact (set on or don't pass it)<br>Default value: `on` |
| donotsendwelcomeemail (optional) | String | Optional Do Not Send Welcome Email (set on or don't pass it) |
| send\_set\_password\_email (optional) | String | Optional Send Set Password Email (set on or don't pass it) |
| permissions (optional) | Array | Optional Permissions for this contact(\["1", "2", "3", "4", "5", "6" \])<br>\[<br>"1", // Invoices permission<br>"2", // Estimates permission<br>"3", // Contracts permission<br>"4", // Proposals permission<br>"5", // Support permission<br>"6" // Projects permission<br>\] |
| invoice\_emails (optional) | String | Optional E-Mail Notification for Invoices (set value same as name or don't pass it)<br>Default value: `invoice_emails` |
| estimate\_emails (optional) | String | Optional E-Mail Notification for Estimate (set value same as name or don't pass it)<br>Default value: `estimate_emails` |
| credit\_note\_emails (optional) | String | Optional E-Mail Notification for Credit Note (set value same as name or don't pass it)<br>Default value: `credit_note_emails` |
| project\_emails (optional) | String | Optional E-Mail Notification for Project (set value same as name or don't pass it)<br>Default value: `project_emails` |
| ticket\_emails (optional) | String | Optional E-Mail Notification for Tickets (set value same as name or don't pass it)<br>Default value: `ticket_emails` |
| task\_emails (optional) | String | Optional E-Mail Notification for Task (set value same as name or don't pass it)<br>Default value: `task_emails` |
| contract\_emails (optional) | String | Optional E-Mail Notification for Contract (set value same as name or don't pass it)<br>Default value: `contract_emails` |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status |
| message | String | Contact updated successful |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| email | String | This Email is already exists |
| status | Boolean | Request status |
| message | String | Contact add fail |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Contacts-PutContact-0_1_0-0)

```
HTTP/1.1 200 OK
{
  "status": true,
  "message": "Contact Updated Successfully"
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Contacts-PutContact-0_1_0-0)
- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Contacts-PutContact-0_1_0-1)

```
    HTTP/1.1 409 Conflict
    {
      "status": false,
      "error": {
			"email":"This Email is already exists"
		},
		"message": "This Email is already exists"
    }
```

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "Contact Update fail"
}
