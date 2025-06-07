## Taxes

### Taxes - Request Taxes information

```
GET yourdomain.com/api/taxes/:id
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
| id | Number | Taxes unique ID. |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| Taxes | Object | information. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | No data were found. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Taxes-GetTaxes-0_0_0-0)

```
HTTP/1.1 200 OK
{
    "id": "1",
    "name": "Tax A",
    "taxrate": "10.00"
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Taxes-GetTaxes-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "No data were found"
}
```

### Taxes - Search Taxes Information

```
GET yourdomain.com/api/taxes/search/:keysearch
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
| Taxes | Object | information. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | No data were found. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Taxes-GetTaxSearch-0_0_0-0)

```
HTTP/1.1 200 OK
    {
      "id": "1",
      "name": "Tax A",
      "taxrate": "10.00"
  }
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Taxes-GetTaxSearch-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "No data were found"
}