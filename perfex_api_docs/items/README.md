## Items

### Items - Request Invoice Item's information

```
GET yourdomain.com/api/items/:id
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
| Item | Object | item information. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | No data were found. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Items-GetItem-0_1_0-0)

```
    HTTP/1.1 200 OK
    {
	      "itemid": "1",
       "rate": "100.00",
       "taxrate": "5.00",
       "taxid": "1",
       "taxname": "PAYPAL",
       "taxrate_2": "9.00",
       "taxid_2": "2",
       "taxname_2": "CGST",
       "description": "JBL Soundbar",
       "long_description": "The JBL Cinema SB110 is a hassle-free soundbar",
       "group_id": "0",
       "group_name": null,
       "unit": ""
    }
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Items-GetItem-0_1_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "No data were found"
}
```

### Items - Search Invoice Item's information

```
GET yourdomain.com/api/items/search/:keysearch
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
| Item | Object | Item Information |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status |
| message | String | No data were found |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Items-GetItemSearch-0_1_0-0)

```
HTTP/1.1 200 OK
{
  "rate": "100.00",
  "id": "1",
  "name": "(100.00) JBL Soundbar",
  "subtext": "The JBL Cinema SB110 is a hassle-free soundbar..."
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Items-GetItemSearch-0_1_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "No data were found"
}
