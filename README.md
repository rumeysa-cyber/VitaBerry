# VitaBerry

VitaBerry is a full-stack e-commerce web application for blueberry products from Bursa, Türkiye. Developed as an individual Web Design and Programming course project, it combines a responsive Turkish-language storefront, secure customer accounts, a shopping cart, order management and an administration panel.

**Developer:** Rümeysa Satılmış  
**Course:** Web Design and Programming  
**University:** Istanbul Topkapı University – Computer Engineering

## Features

### Customer storefront

- Responsive home page, product catalogue and product detail pages
- 21 active products in the demonstrated catalogue, including fresh, frozen and dried blueberries, preserves, beverages and gift sets
- Product search, category filtering, sorting and stock availability
- Package quantities displayed in g, kg, ml, L or sets
- Shopping cart with quantity updates, removal and guest-to-account cart merging
- Registration, login, delivery addresses and checkout
- Purchase history with order dates and details
- Product-specific questions and administrator responses

### Administration

- Role-protected administration interface
- Add, edit and deactivate products
- Update stock, prices, measurements and catalogue information
- Review and manage customer orders
- Answer customer product questions

### Business rules and security

- Spring Security and JWT authentication with customer and administrator roles
- Encoded passwords and backend access control
- Server-side validation and exception handling
- Transactional stock management and product soft deletion
- Shipping costs 100 TL for a subtotal below 1,000 TL and is free for subtotals of 1,000 TL or more

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | HTML, CSS, JavaScript, React, Material UI, React Router, Axios, Vite |
| Backend | Java 17, Spring Boot, Spring Security, Spring Data JPA, Maven, JWT |
| Database | PostgreSQL |
| Development tools | VS Code, IntelliJ IDEA |

## Project structure

```text
VitaBerry/
├── README.md
├── VitaBerryReport.pdf
└── SourceCode/
    ├── frontend/                 # React application
    ├── backend/                  # Spring Boot application
    └── database/
        ├── vitaberry_db.sql
        └── vitaberry_db_backup.dump
```

### Backend architecture

The backend separates responsibilities into Controller, Service, Repository, Entity, DTO, Security, Exception Handling and Configuration packages.

```text
React frontend
      |
      | HTTP / JSON
      v
REST controllers
      |
Business services
      |
JPA repositories
      |
PostgreSQL
```

## Local setup

### Prerequisites

- Java 17
- Node.js and npm compatible with the frontend's package.json (developed using Node.js 24)
- PostgreSQL (developed and backed up using PostgreSQL 17)
- Maven or the project's Maven Wrapper

The commands below assume that the terminal is initially open in the VitaBerry project root and PostgreSQL is running locally.

### 1. Prepare the database

Use an existing local PostgreSQL role with the permissions required to create and restore the database. Replace the example role name with your own.

```bash
DB_USER=your_postgresql_role

createdb -h localhost -p 5432 -U "$DB_USER" vitaberry_db

pg_restore -h localhost -p 5432 -U "$DB_USER" \
  --no-owner --no-privileges --exit-on-error \
  -d vitaberry_db SourceCode/database/vitaberry_db_backup.dump
```

Restore into a newly created, empty database. If the database already exists, do not overwrite it: use a separate empty test database or keep the existing installation. If the selected role cannot create a database, ask the local PostgreSQL administrator to create it.

The custom-format dump is the preferred backup for restoration. The SQL export is also included in the database directory. Do not import both into the same database.

### 2. Start the backend

In a terminal at the project root:

```bash
cd SourceCode/backend
```

Set the database connection and JWT secret for your own local environment. Replace the example role and password with local credentials.

```bash
export SPRING_DATASOURCE_URL='jdbc:postgresql://localhost:5432/vitaberry_db'
export SPRING_DATASOURCE_USERNAME='your_postgresql_role'
export DB_PASSWORD='your_local_password'
export JWT_SECRET="$(openssl rand -base64 48)"
```

Keep the JWT secret private and consistent while the application is running. Alternatively, configure these environment variables in the IntelliJ IDEA backend run configuration. Check the existing backend application configuration for any additional required properties.

```bash
./mvnw spring-boot:run
```

If Maven Wrapper is not executable on macOS or Linux, use `chmod +x mvnw` before running it. If Maven is installed separately, `mvn spring-boot:run` is an alternative.

Backend local address: **http://localhost:8080**

### 3. Start the frontend

Open a second terminal at the project root.

```bash
cd SourceCode/frontend
npm install
npm run dev
```

Open **http://localhost:5173** in a browser. The frontend's Axios configuration should point to the backend's local API address.

### 4. Try the application

1. Register a customer account and log in.
2. Browse and filter the catalogue.
3. Add products to the cart and change quantities.
4. Add or select a delivery address and review the shipping cost.
5. Confirm a demonstration order and view purchase history.
6. Ask a product question.
7. Using an authorized administrator account, manage products and stock and respond to the question.

Administrator access requires an appropriately authorized account. Do not publish administrator credentials or reuse real passwords.

## Build

Frontend (from SourceCode/frontend):

```bash
npm run build
```

Backend (from SourceCode/backend, with the required configuration available):

```bash
./mvnw clean package
```

## Project status

The application was developed and manually tested locally. The frontend and backend build commands were reported successful, and the database backup archive was created and its table of contents inspected. A full restore test on a separate database and a complete automated test suite remain future work.

Checkout is a course demonstration; it does not process actual online payments. Production deployment, payment integration and verification of commercial image rights are outside the current implementation.

## Submission and privacy

The English project report is included in the main project directory. Dependencies can be recreated with npm and Maven; generated directories such as node_modules, dist and target are not needed in the source submission.

Before sharing the repository, remove secrets from configuration files and check that the database exports contain only fictional/test accounts, addresses and orders. Do not publish real customer information, password hashes, private JWT secrets or database passwords. Use a private repository for coursework that includes personal identifiers or non-public data.
