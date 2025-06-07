## Staff

### Staff - Request Staff information

```
GET yourdomain.com/api/staff/:id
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
| id | Number | Staff unique ID. |

#### Success 200

json

| Field | Type | Description |
| --- | --- | --- |
| Staff | Object | information. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | No data were found. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Staff-GetStaff-0_0_0-0)

```
HTTP/1.1 200 OK
{
    "staffid": "1",
    "email": "info@themesic.com",
    "firstname": "John",
    "lastname": "Doe",
    "facebook": "",
    "linkedin": "",
    "phonenumber": "123456789",
    "skype": "",
    "password": "password",
    "datecreated": "2019-07-19 10:57:23",
    "profile_image": null,
    "last_ip": "::1",
    "last_login": "2019-07-19 11:15:28",
    "last_activity": "2019-07-19 11:25:32",
    "last_password_change": null,
    "new_pass_key": null,
    "new_pass_key_requested": null,
    "admin": "1",
    "role": "0",
    "active": "1",
    "default_language": "",
    "direction": "ltr",
    "media_path_slug": "john-doe",
    "is_not_staff": "0",
    "hourly_rate": "0.00",
    "two_factor_auth_enabled": "0",
    "two_factor_auth_code": null,
    "two_factor_auth_code_requested": null,
    "email_signature": null,
    "google_auth_secret": null
}
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Staff-GetStaff-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "No data were found"
}
```

### Staff - Search Staff Information

```
GET yourdomain.com/api/staff/search/:keysearch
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
| Staff | Object | information. |

#### Error 4xx

json

| Name | Type | Description |
| --- | --- | --- |
| status | Boolean | Request status. |
| message | String | No data were found. |

- [Success-Response:](https://perfexcrm.themesic.com/apiguide/#success-examples-Staff-GetStaffSearch-0_0_0-0)

```
HTTP/1.1 200 OK
    {
      "staffid": "1",
      "email": "info@themesic.com",
      "firstname": "John",
      "lastname": "Doe",
      "facebook": "",
      "linkedin": "",
      "phonenumber": "123456789",
      "skype": "",
      "password": "password",
      "datecreated": "2019-07-19 10:57:23",
      "profile_image": null,
      "last_ip": "::1",
      "last_login": "2019-07-19 11:15:28",
      "last_activity": "2019-07-19 11:25:32",
      "last_password_change": null,
      "new_pass_key": null,
      "new_pass_key_requested": null,
      "admin": "1",
      "role": "0",
      "active": "1",
      "default_language": "",
      "direction": "ltr",
      "media_path_slug": "john-doe",
      "is_not_staff": "0",
      "hourly_rate": "0.00",
      "two_factor_auth_enabled": "0",
      "two_factor_auth_code": null,
      "two_factor_auth_code_requested": null,
      "email_signature": null,
      "google_auth_secret": null
  }
```

- [Error-Response:](https://perfexcrm.themesic.com/apiguide/#error-examples-Staff-GetStaffSearch-0_0_0-0)

```
HTTP/1.1 404 Not Found
{
  "status": false,
  "message": "No data were found"
}