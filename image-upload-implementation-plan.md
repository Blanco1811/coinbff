# Image Upload Implementation Plan

## Problem Analysis

1. **Root Cause**: The `/api/upload` API route is empty, causing a 405 Method Not Allowed error when the client tries to upload an image.

2. **Error Location**: The error occurs in `useImageUploader.js` at line 80 when trying to upload an image to the server.

3. **Current Implementation**:
   - The `ImageUploader` component allows users to select an image file
   - The `useImageUploader` hook sends the file to `/api/upload` using a POST request
   - The API route doesn't exist, causing the request to fail

## Solution Plan

We'll implement the missing `/api/upload` API route to handle file uploads and store them locally in a public directory.

### 1. Create Upload Directory

First, we need to create a directory to store uploaded files:

```mermaid
graph TD
    A[public/] --> B[uploads/]
```

### 2. Implement API Route

We'll implement the `/api/upload` route to:
- Handle POST requests with multipart form data
- Process uploaded files
- Save them to the public/uploads directory
- Return the URL to the saved file

```mermaid
sequenceDiagram
    participant Client as ImageUploader Component
    participant API as /api/upload Route
    participant FS as File System
    
    Client->>API: POST /api/upload with image file
    API->>API: Validate file (type, size)
    API->>FS: Save file to public/uploads
    API->>Client: Return file URL
```

### 3. Implementation Steps

1. **Create Upload Directory**:
   - Create a directory at `public/uploads` to store uploaded files

2. **Implement API Route**:
   - Update `src/app/api/upload/route.js` to handle file uploads
   - Use Next.js's built-in formData parsing to handle multipart form data
   - Generate unique filenames to prevent conflicts
   - Save files to the public/uploads directory
   - Return the URL path to the saved file

3. **Error Handling**:
   - Add proper validation for file types and sizes
   - Implement error handling for failed uploads
   - Return appropriate HTTP status codes and error messages

## Technical Implementation Details

### API Route Implementation

We'll implement the `/api/upload` route using Next.js App Router conventions:

```javascript
// src/app/api/upload/route.js
import { NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { v4 as uuidv4 } from 'uuid'; // We'll need to install this package

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get('image');
    
    if (!file) {
      return NextResponse.json(
        { error: 'No file uploaded' },
        { status: 400 }
      );
    }

    // Validate file type
    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'File must be a valid image (JPG, PNG, GIF, WebP)' },
        { status: 400 }
      );
    }

    // Validate file size (10MB max)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: 'File size must be less than 10MB' },
        { status: 400 }
      );
    }

    // Create uploads directory if it doesn't exist
    const uploadsDir = join(process.cwd(), 'public/uploads');
    try {
      await mkdir(uploadsDir, { recursive: true });
    } catch (err) {
      // Directory already exists or cannot be created
      console.error('Error creating uploads directory:', err);
    }

    // Generate unique filename
    const fileExtension = file.name.split('.').pop();
    const fileName = `${uuidv4()}.${fileExtension}`;
    const filePath = join(uploadsDir, fileName);

    // Convert file to buffer and save it
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    await writeFile(filePath, buffer);

    // Return the URL to the saved file
    const fileUrl = `/uploads/${fileName}`;
    
    return NextResponse.json({ url: fileUrl });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: 'Error uploading file' },
      { status: 500 }
    );
  }
}
```

### Dependencies

We'll need to install the `uuid` package to generate unique filenames:

```bash
npm install uuid
```

## Testing Plan

After implementing the solution, we should test:

1. Uploading different types of image files (JPG, PNG, GIF, WebP)
2. Uploading files of different sizes
3. Uploading multiple files in succession
4. Verifying that files are correctly saved to the public/uploads directory
5. Verifying that the returned URLs work correctly in the browser

## Fallback Handling

The current `useImageUploader.js` already has fallback handling for server errors, which is good. It will use a local preview if the server upload fails. We should keep this functionality for robustness.