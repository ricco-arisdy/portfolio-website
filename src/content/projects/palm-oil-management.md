## Overview

The Palm Oil Plantation Management App is an Android-based mobile application developed as a final year project at Universitas Muhammadiyah Yogyakarta.

The application was designed to help small and medium-scale palm oil farmers in Bahar Utara District, Jambi, digitalize plantation management and agricultural record-keeping.

## Problem Statement

Traditional plantation record-keeping relies heavily on paper-based documentation.

This approach presents several challenges:

- Records are vulnerable to loss or damage.
- Historical plantation data is difficult to retrieve.
- Harvest income and maintenance expenses are difficult to analyze.
- Preparing plantation reports requires manual effort.
- Farmers have limited access to visual representations of plantation performance.

## Objectives

- Digitalize plantation record-keeping.
- Simplify harvest and maintenance data management.
- Provide financial summaries and data visualization.
- Support historical data analysis.
- Generate downloadable PDF reports.
- Provide a user-friendly mobile application for farmers.

## My Role

Mobile Application Developer and Backend Developer.

My responsibilities included:

- Requirement analysis.
- System design and database modeling.
- UI/UX design.
- Mobile application development.
- REST API development and integration.
- Database implementation.
- Backend deployment.
- Software testing and usability evaluation.

## Tech Stack

### Mobile Development

- Flutter
- Dart
- Provider
- MVVM

### Backend and Database

- PHP
- MySQL
- REST API

### Development Tools

- Visual Studio Code
- Figma
- Draw.io
- Postman

### Infrastructure

- cPanel Shared Hosting

## Key Features

### Authentication

- User registration.
- User login.
- Password reset.
- Logout.

### Plantation Management

- Add plantation records.
- View plantation information.
- Update plantation records.
- Delete plantation records.

### Harvest Management

- Record harvest activities.
- Manage harvest quantity and selling prices.
- View historical harvest records.
- Update and delete harvest records.

### Maintenance Management

- Record plantation maintenance activities.
- Manage maintenance expenses.
- View historical maintenance records.
- Update and delete maintenance records.

### Dashboard and Statistics

- Plantation summaries.
- Harvest income summaries.
- Maintenance expense summaries.
- Financial balance summaries.

### Reporting

- Filter reports by plantation.
- Filter reports by date range.
- Visualize plantation data using charts.
- Export reports to PDF.

## System Architecture

The application uses a three-tier client-server architecture.

### Presentation Layer

The Flutter mobile application handles user interaction, application state, and data presentation.

### Application Layer

The PHP REST API handles business logic, authentication, data validation, and communication between the mobile application and database.

### Data Layer

MySQL provides persistent storage for user accounts, plantation records, harvest records, and maintenance records.

### Application Architecture

The mobile application applies the Model-View-ViewModel (MVVM) architecture to separate user interface components, presentation logic, and data management.

## Database Design

The main database entities include:

- Users
- Plantations
- Harvest Records
- Maintenance Records

The primary relationships are:

- One user can manage multiple plantations.
- One plantation belongs to one user.
- One plantation can have multiple harvest records.
- One plantation can have multiple maintenance records.

## UI/UX Design

The user interface was designed to provide a simple and accessible experience for palm oil farmers.

The design focuses on:

- Clear navigation.
- Consistent visual components.
- Readable typography.
- Agricultural-themed visual identity.
- Accessible plantation summaries.
- Simplified data entry.

## Testing & Quality

### Functional Testing

Black-box testing was used to evaluate application functionality, including authentication, plantation management, harvest management, maintenance management, and reporting.

### User Acceptance Testing

User Acceptance Testing (UAT) was conducted to evaluate whether the application met user needs.

The evaluation received positive feedback from the majority of respondents.

### Usability Testing

The application was evaluated using the System Usability Scale (SUS).

| Evaluation     | Result                 |
| -------------- | ---------------------- |
| Testing Method | System Usability Scale |
| SUS Score      | 78.67 / 100            |

The SUS result indicates above-average perceived usability.

## Challenges & Solutions

### Manual Record-Keeping

Problem:

Plantation records were maintained using paper-based documentation.

Solution:

Developed a centralized digital recording system with structured plantation, harvest, and maintenance data.

### Financial Data Analysis

Problem:

Farmers had difficulty reviewing historical income and maintenance expenses.

Solution:

Implemented financial summaries, data visualization, and date-based reporting.

### Report Preparation

Problem:

Preparing plantation reports manually required additional effort.

Solution:

Implemented downloadable PDF reports.

## Results & Achievements

- Developed an Android-based plantation management application.
- Implemented a REST API using PHP and MySQL.
- Deployed the backend to shared hosting.
- Implemented plantation data visualization and PDF reporting.
- Conducted functional testing and User Acceptance Testing.
- Achieved a System Usability Scale score of 78.67.

## Project Links

Repository and application links will be provided when available.
