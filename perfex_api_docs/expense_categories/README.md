## Expense Categories

### Expense\_Categories - Request Expense category

```
GET yourdomain.com/api/common/expense_category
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
| Expense | Array | category information. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | No data were found. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Expense_Categories-GetExpense_category-0_3_0-0)

```
HTTP/1.1 200 OK
{

   [\
       {\
           "id": "1",\
           "name": "cloud server",\
           "description": "AWS server"\
       },\
       {\
           "id": "2",\
           "name": "website domain",\
           "description": "domain Managment and configurations"\
       }\
   ]

}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Expense_Categories-GetExpense_category-0_3_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "No data were found"
}