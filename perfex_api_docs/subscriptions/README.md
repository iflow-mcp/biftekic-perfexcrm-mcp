## Subscriptions

### Subscriptions - Add New Subscription

```
POST yourdomain.com/api/subscriptions/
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
| name | String | New subscription name. |
| description | Text | Detailed description of the subscription. |
| description\_in\_item | TinyInt | Indicates if the description is included in the item (1 or 0). |
| clientid | Int | Client ID. |
| date | Date | Subscription start date (YYYY-MM-DD). |
| terms | Text | Subscription terms. |
| currency | Int | Currency ID. |
| tax\_id | Int | Tax ID. |
| stripe\_tax\_id\_2 | Varchar | Stripe tax ID. |
| stripe\_plan\_id | Text | Stripe plan ID. |
| stripe\_subscription\_id | Text | Stripe Subscription ID. |
| tax\_id\_2 | Int | Second tax ID. |
| next\_billing\_cycle | BigInt | Next billing cycle timestamp. |
| ends\_at | BigInt | Subscription end timestamp. |
| status | Varchar | Subscription status (e.g., active). |
| quantity | Int | Subscription quantity. |
| project\_id | Int | Associated project ID. |
| hash | Varchar | Unique hash identifier. |
| created | DateTime | Creation timestamp (YYYY-MM-DD HH:MM:SS). |
| created\_from | Int | ID of the creator. |
| date\_subscribed | DateTime | Subscription date (YYYY-MM-DD HH:MM:SS). |
| in\_test\_environment | Int | Indicates if the subscription is in a test environment (1 or 0). |
| last\_sent\_at | DateTime | Last sent timestamp (YYYY-MM-DD HH:MM:SS). |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | Success message. |

#### Error 4xx

json

| Name | Description |
| --- | --- |
| DataNotAdded | Data could not be added. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Subscriptions-AddNewSubscription-0_0_0-0)

```
HTTP/1.1 200 OK
{
    "status": true,
    "message": "Data Added Successfully"
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Subscriptions-AddNewSubscription-0_0_0-0)

```
HTTP/1.1 400 Bad Request
{
    "status": false,
    "error": "Data not Added"
}
```

### Subscriptions - Delete a Subscription

```
DELETE yourdomain.com/api/subscriptions/:id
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
| id | id | ID for data Deletion. |

#### Error 4xx

json

| Name | Description |
| --- | --- |
|  |  |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Subscriptions-Delete_a_Subscription-0_0_0-0)

```
HTTP/1.1 200 OK
 {
     "status": true,
     "message": "Delete Successful."
 }
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Subscriptions-Delete_a_Subscription-0_0_0-0)

```
   HTTP/1.1 404 Not Found
{
    "status": false,
    "message": "Delete Fail."
}
```

### Subscriptions - Request Subscription Information

```
GET yourdomain.com/api/subscriptions/:id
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
| id | id | Data id ID. |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| Data | Object | Information |

#### Error 4xx

json

| Name | Description |
| --- | --- |
| DataNotFound | The id of the data was not found. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Subscriptions-Request_Subscription_Information-0_0_0-0)

```
HTTP/1.1 200 OK
[\
    {\
     'name' => varchar 'New  subscription'\
     'description' => text 'This is a detailed description of subscription'\
     'description_in_item' => tinyint '1'\
     'clientid' => int '123'\
     'date' => date '2024-01-31'\
     'terms' => text 'subscription payment is due'\
     'currency ' => int '4'\
     'tax_id ' => int '456'\
     'stripe_tax_id_2' => varchar 'tax-789'\
     'stripe_plan_id' => text 'subscription_ABC'\
     'stripe_subscription_id' => text 'subscription_ABC'\
     'tax_id_2': int '12',\
     'stripe_subscription_id' => text 'sub_123456789'\
     'next_billing_cycle' => bigint '1643808000'\
     'ends_at' => bigint '1646486400'\
     'status' => varchar 'active'\
     'quantity' => int '5'\
     'project_id' => int '789'\
     'hash' => varchar 'a1b2c3'\
     'created' => datetime '2024-01-31 12:34:56'\
     'created_from' => int '1'\
     'date_subscribed' => datetime '2024-01-31 10:00:00'\
     'in_test_environment' => int '1'\
     'last_sent_at' => datetime '2024-01-31 14:45:00'\
    }\
]
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Subscriptions-Request_Subscription_Information-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
    "status": false,
    "message": "No data were found"
}
```

### Subscriptions - Request all Subscriptions

```
GET yourdomain.com/api/subscriptions/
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
| Data | Object | Information |

#### Error 4xx

json

| Name | Description |
| --- | --- |
| DataNotFound | The id of the data was not found. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Subscriptions-Request_Subscriptions-0_0_0-0)

```
HTTP/1.1 200 OK
[\
    {\
     'name' => varchar 'New  subscription'\
     'description' => text 'This is a detailed description of subscription'\
     'description_in_item' => tinyint '1'\
     'clientid' => int '123'\
     'date' => date '2024-01-31'\
     'terms' => text 'subscription payment is due'\
     'currency ' => int '4'\
     'tax_id ' => int '456'\
     'stripe_tax_id_2' => varchar 'tax-789'\
     'stripe_plan_id' => text 'subscription_ABC'\
     'stripe_subscription_id' => text 'subscription_ABC'\
     'tax_id_2': int '12',\
     'stripe_subscription_id' => text 'sub_123456789'\
     'next_billing_cycle' => bigint '1643808000'\
     'ends_at' => bigint '1646486400'\
     'status' => varchar 'active'\
     'quantity' => int '5'\
     'project_id' => int '789'\
     'hash' => varchar 'a1b2c3'\
     'created' => datetime '2024-01-31 12:34:56'\
     'created_from' => int '1'\
     'date_subscribed' => datetime '2024-01-31 10:00:00'\
     'in_test_environment' => int '1'\
     'last_sent_at' => datetime '2024-01-31 14:45:00'\
    }\
]
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Subscriptions-Request_Subscriptions-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
    "status": false,
    "message": "No data were found"
}
```

### Subscriptions - Update a Subscription

```
PUT yourdomain.com/api/subscriptions/:id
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
| id | id | ID for update data. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Subscriptions-Update_a_Subscription-0_0_0-0)

```
HTTP/1.1 200 OK
{
  "status": true,
  "message": "Data Update Successful."
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Subscriptions-Update_a_Subscription-0_0_0-0)

```
    HTTP/1.1 404 Not Found
 {
      "status": false,
      "message": "Data Not Acceptable OR Not Provided"
 }

{
   "status": false,
   "message": "Data Update Fail."
}
