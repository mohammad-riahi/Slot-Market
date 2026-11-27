# SlotMarket

A full-stack web application for managing and booking available shipping slots.

## Overview

SlotMarket connects Feeder companies with Line Agents, allowing agents to browse available shipping slot offers and submit booking requests.

Feeder companies can manage voyages, publish slot offers, and review booking requests.

## Tech Stack

**Frontend**

- React
- Vite
- React Router
- Axios
- CSS Modules

**Backend**

- Node.js
- Express.js
- Prisma ORM
- JWT Authentication
- bcrypt

**Database & Deployment**

- PostgreSQL
- Docker
- Docker Compose
- Nginx

## Core Features

- User authentication and authorization
- Role-based access control (FEEDER and LINE_AGENT)
- Voyage management
- Shipping slot offer management
- Booking creation
- Booking approval and rejection
- Backend validation and authorization
- Dockerized application environment

## User Roles

### Feeder

- Manage voyages
- Create and manage slot offers
- View booking requests
- Approve or reject bookings

### Line Agent

- Browse available slot offers
- Submit booking requests
- View booking status

## Application Architecture

Frontend (React) → Backend (Express.js) → PostgreSQL

The application is containerized using Docker Compose.

## Source Code

GitHub repository link will be added here.

## Author

Mohammad Riahi
