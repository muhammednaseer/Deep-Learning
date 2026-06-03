# Candidate Portal - Stage 1

This is the Stage 1 implementation of a Candidate Data Entry Module with CV upload functionality.

## Tech Stack
- **Frontend**: Next.js (App Router), Tailwind CSS, React-Dropzone, Lucide-React, Zod
- **Backend**: Next.js API Routes, Prisma ORM
- **Database**: SQLite (Local)
- **Storage**: Local filesystem (`uploads/` directory)

## Setup Instructions

1. **Install Dependencies**:
   ```bash
   cd candidate-portal
   npm install
   ```

2. **Database Initialization**:
   The project comes with a pre-configured SQLite database. If you need to reset it or re-run migrations:
   ```bash
   npx prisma migrate dev
   ```

3. **Run the Application**:
   ```bash
   npm run dev
   ```
   The application will be available at `http://localhost:3000`.

## Features
- **CV Upload**: Drag-and-drop zone for `.pdf`, `.doc`, and `.docx` files.
- **Structured Data Form**: Captures candidate details including salary (AED/INR), discipline, location, and years of experience.
- **Validation**: Client-side and server-side validation using Zod.
- **Success State**: Immediate feedback after successful submission.
- **Storage**: CVs are saved with unique IDs in the `uploads/` folder.
