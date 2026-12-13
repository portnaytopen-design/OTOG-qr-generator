# QR Code Generator with User Accounts

A web system where users generate QR codes, register/log in, and save, reload and delete their QR codes in a MySQL database.

## 1. Objectives
- Generate QR codes from text or links with custom size, color and error correction.
- Let users register and log in securely.
- Save, load and delete each user's QR codes in a database.
- Provide a clear interface that works on desktop and mobile.

## 2. Technology stack
| Layer | Tools |
|---|---|
| Front end | HTML, CSS (responsive grid), JavaScript, qrcodejs library |
| Back end | PHP 8 (PDO), PHP sessions |
| Database | MySQL / MariaDB (XAMPP) |
| Server | Apache (XAMPP) |

## 3. Setup (XAMPP)
1. Install XAMPP and start **Apache** and **MySQL** in the control panel.
2. Copy the `qr-thesis` folder into `C:\xampp\htdocs\`.
3. Open `http://localhost/phpmyadmin`, choose **Import**, select `database.sql`, click **Go**.
4. If your MySQL has a password, edit the connection line in `config.php`.
5. Open `http://localhost/qr-thesis/`.
6. To test on a phone: connect it to the same Wi-Fi and open `http://<your-PC-IP>:80/qr-thesis/`.

## 4. Folder structure
```
qr-thesis/
  index.html     page layout
  style.css      styling and responsive rules
  app.js         QR generation, API calls, UI logic
  config.php     database connection and helper functions
  api/auth.php   register, login, logout, current user
  api/qr.php     list, save and delete QR codes
  database.sql   database and table creation script
```

## 5. Database design
**users** 1 ---- * **qr_codes** (one user owns many QR codes; deleting a user deletes their codes).

### users
| Column | Type | Notes |
|---|---|---|
| id | INT UNSIGNED | Primary key, auto increment |
| username | VARCHAR(50) | Unique |
| email | VARCHAR(100) | Unique |
| password_hash | VARCHAR(255) | Hashed with `password_hash()` |
| created_at | TIMESTAMP | Default current time |

### qr_codes
| Column | Type | Notes |
|---|---|---|
| id | INT UNSIGNED | Primary key, auto increment |
| user_id | INT UNSIGNED | Foreign key to users.id, ON DELETE CASCADE |
| label | VARCHAR(100) | Name shown in the saved list |
| content | TEXT | Text or link encoded in the QR code |
| size | SMALLINT | 200, 300, 400 or 600 pixels |
| error_level | ENUM | L, M, Q or H |
| fg_color / bg_color | CHAR(7) | Hex colors such as #000000 |
| created_at | TIMESTAMP | Default current time |

## 6. API endpoints
| Method | URL | Purpose |
|---|---|---|
| POST | `api/auth.php?action=register` | Create account and log in |
| POST | `api/auth.php?action=login` | Log in |
| GET | `api/auth.php?action=logout` | Log out |
| GET | `api/auth.php?action=me` | Get current user or null |
| GET | `api/qr.php` | List the logged-in user's QR codes |
| POST | `api/qr.php` | Save a QR code |
| DELETE | `api/qr.php?id=N` | Delete one of the user's QR codes |

All responses are JSON. Errors return an HTTP status code and `{ "error": "message" }`.

## 7. Security measures
- Passwords are hashed with `password_hash()` and checked with `password_verify()`.
- All SQL uses PDO prepared statements (prevents SQL injection).
- Every save and delete is limited to the logged-in user's own rows (`user_id` check).
- Server-side validation of username, email, password, size, error level and colors.
- Session ID is regenerated at login to prevent session fixation.
- The front end inserts saved text with `textContent`, which prevents XSS.

## 8. Test checklist
| # | Test | Expected result |
|---|---|---|
| 1 | Type a link | QR code appears and updates live |
| 2 | Scan the code with a phone | Opens the link |
| 3 | Register with a short password | Error message shown |
| 4 | Register with a valid account | Logged in, name shown in header |
| 5 | Register with the same email again | "already taken" error |
| 6 | Log in with the wrong password | "Wrong email or password" |
| 7 | Save a QR code | Appears in "My saved QR codes" |
| 8 | Refresh the page | Still logged in, list still loads |
| 9 | Load a saved code | Settings and preview are restored |
| 10 | Delete a saved code | Removed from list and database |
| 11 | Log in as another user | Cannot see the first user's codes |
| 12 | Resize browser or open on phone | Layout stacks into one column |

## 9. Limitations and future work
- QR codes are generated in the browser; only their settings are stored, not the images.
- No password reset or email verification yet.
- Possible additions: logo in the center, scan counter, Wi-Fi and vCard formats, CSRF tokens.
