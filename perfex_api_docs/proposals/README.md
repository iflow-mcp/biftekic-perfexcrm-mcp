## Proposals

### Proposals - Add New Proposal

```
POST yourdomain.com/api/proposals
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
| subject | String | Mandatory Proposal Subject. |
| content | String | Mandatory Proposal Content. |
| rel\_type | String | Mandatory Proposal Relation Type. |
| rel\_id | String | Mandatory Proposal Relation ID. |
| status | String | Mandatory Proposal Status. |
| date | Date | Mandatory Proposal Date. |
| currency | String | Mandatory Proposal Currency. |
| assigned (optional) | String | Optional Proposal Assigned. |
| tags (optional) | String | Optional Proposal Tags. |
| open\_till (optional) | Date | Optional Proposal Open Till. |
| total (optional) | String | Optional Proposal Total. |
| newitems (optional) | Array | Optional Proposal New Items. |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| status | String | Request status. |
| message | String | Proposal add successful. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | String | Request status. |
| message | String | Proposal add fail. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Proposals-PostProposal-0_0_0-0)

```
HTTP/1.1 200 OK
{
  "status": true,
  "message": "Proposal add successful."
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Proposals-PostProposal-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "Proposal add fail."
}
```

### Proposals - Delete a Proposal

```
DELETE yourdomain.com/api/delete/proposals/:id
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
| id | Number | Proposal unique ID. |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| status | String | Request status. |
| message | String | Proposal Delete Successful. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | String | Request status. |
| message | String | Proposal Delete Fail. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Proposals-DeleteProposal-0_0_0-0)

```
HTTP/1.1 200 OK
{
  "status": true,
  "message": "Proposal Delete Successful."
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Proposals-DeleteProposal-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "Proposal Delete Fail."
}
```

### Proposals - Request Proposals information

```
GET yourdomain.com/api/proposals/:id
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
| id | Number | Proposals unique ID. |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| Proposals | Object | information. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | No data were found. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Proposals-GetProposals-0_0_0-0)

```
HTTP/1.1 200 OK
{
    "id": "1",
    "subject": "Proposal A",
    "content": "Proposal A Content",
    "addedfrom": "1",
    "datecreated": "2019-07-19 11:07:12",
    "total": "100.00",
    "subtotal": "100.00",
    "total_tax": "0.00",
    "adjustment": "0.00",
    "discount_percent": "0.00",
    "discount_total": "0.00",
    "discount_type": "",
    "show_quantity_as": "1",
    "currency": "1",
    "open_till": "2019-08-30",
    "date": "2019-07-19",
    "rel_id": "1",
    "rel_type": "customer",
    "assigned": "1",
    "hash": "f5f8a9f8a9f8a9f8a9f8a9f8a9f8a9f8",
    "proposal_to": "Themesic Interactive",
    "country": "0",
    "zip": null,
    "state": null,
    "city": null,
    "address": null,
    "email": "info@themesic.com",
    "phone": "123456789",
    "allow_comments": "1",
    "status": "1",
    "estimate_id": null,
    "invoice_id": null,
    "date_converted": null,
    "pipeline_order": "0",
    "is_expiry_notified": "0",
    "acceptance_firstname": null,
    "acceptance_lastname": null,
    "acceptance_email": null,
    "acceptance_date": null,
    "acceptance_ip": null,
    "signature": null,
    "short_link": null,
    "items": [
        {
            "id": "1",
            "rel_id": "1",
            "rel_type": "proposal",
            "description": "Item A",
            "long_description": "Item A Long Description",
            "qty": "1",
            "rate": "100.00",
            "unit": "",
            "item_order": "1"
        }
    ],
    "attachments": [],
    "comments": [],
    "currency_name": "USD",
    "symbol": "$",
    "status_name": "Draft",
    "rel_data": {
        "type": "customer",
        "id": "1",
        "name": "Themesic Interactive",
        "email": "info@themesic.com",
        "phone": "123456789",
        "address": null,
        "zip": null,
        "city": null,
        "state": null,
        "country_name": null,
        "country_code": null
    },
    "assignee": {
        "staffid": "1",
        "firstname": "John",
        "lastname": "Doe"
    }
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Proposals-GetProposals-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "No data were found"
}
```

### Proposals - Search Proposals Information

```
GET yourdomain.com/api/proposals/search/:keysearch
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
| Proposals | Object | information. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | No data were found. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Proposals-GetProposalSearch-0_0_0-0)

```
HTTP/1.1 200 OK
    {
      "id": "1",
      "subject": "Proposal A",
      "content": "Proposal A Content",
      "addedfrom": "1",
      "datecreated": "2019-07-19 11:07:12",
      "total": "100.00",
      "subtotal": "100.00",
      "total_tax": "0.00",
      "adjustment": "0.00",
      "discount_percent": "0.00",
      "discount_total": "0.00",
      "discount_type": "",
      "show_quantity_as": "1",
      "currency": "1",
      "open_till": "2019-08-30",
      "date": "2019-07-19",
      "rel_id": "1",
      "rel_type": "customer",
      "assigned": "1",
      "hash": "f5f8a9f8a9f8a9f8a9f8a9f8a9f8a9f8",
      "proposal_to": "Themesic Interactive",
      "country": "0",
      "zip": null,
      "state": null,
      "city": null,
      "address": null,
      "email": "info@themesic.com",
      "phone": "123456789",
      "allow_comments": "1",
      "status": "1",
      "estimate_id": null,
      "invoice_id": null,
      "date_converted": null,
      "pipeline_order": "0",
      "is_expiry_notified": "0",
      "acceptance_firstname": null,
      "acceptance_lastname": null,
      "acceptance_email": null,
      "acceptance_date": null,
      "acceptance_ip": null,
      "signature": null,
      "short_link": null,
      "items": [
          {
              "id": "1",
              "rel_id": "1",
              "rel_type": "proposal",
              "description": "Item A",
              "long_description": "Item A Long Description",
              "qty": "1",
              "rate": "100.00",
              "unit": "",
              "item_order": "1"
          }
      ],
      "attachments": [],
      "comments": [],
      "currency_name": "USD",
      "symbol": "$",
      "status_name": "Draft",
      "rel_data": {
          "type": "customer",
          "id": "1",
          "name": "Themesic Interactive",
          "email": "info@themesic.com",
          "phone": "123456789",
          "address": null,
          "zip": null,
          "city": null,
          "state": null,
          "country_name": null,
          "country_code": null
      },
      "assignee": {
          "staffid": "1",
          "firstname": "John",
          "lastname": "Doe"
      }
  }
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Proposals-GetProposalSearch-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "No data were found"
}
```

### Proposals - Update a Proposal

```
PUT yourdomain.com/api/proposals/:id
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
| subject | String | Mandatory Proposal Subject. |
| content | String | Mandatory Proposal Content. |
| rel\_type | String | Mandatory Proposal Relation Type. |
| rel\_id | String | Mandatory Proposal Relation ID. |
| status | String | Mandatory Proposal Status. |
| date | Date | Mandatory Proposal Date. |
| currency | String | Mandatory Proposal Currency. |
| assigned (optional) | String | Optional Proposal Assigned. |
| tags (optional) | String | Optional Proposal Tags. |
| open\_till (optional) | Date | Optional Proposal Open Till. |
| total (optional) | String | Optional Proposal Total. |
| newitems (optional) | Array | Optional Proposal New Items. |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| status | String | Request status. |
| message | String | Proposal Update Successful. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | String | Request status. |
| message | String | Proposal Update Fail. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Proposals-PutProposal-0_0_0-0)

```
HTTP/1.1 200 OK
{
  "status": true,
  "message": "Proposal Update Successful."
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Proposals-PutProposal-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "Proposal Update Fail."
}