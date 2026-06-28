import { NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { v4 as uuidv4 } from 'uuid';

console.log('Upload route module loaded');

export async function POST(request) {
  console.log('[/api/upload] POST request received');
  try {
    const formData = await request.formData();
    const file = formData.get('image');
    
    if (!file) {
      console.log('[/api/upload] No file uploaded');
      return NextResponse.json(
        { error: 'No file uploaded' },
        { status: 400 }
      );
    }

    console.log(`[/api/upload] File received: ${file.name}, type: ${file.type}, size: ${file.size}`);

    // Validate file type
    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      console.log(`[/api/upload] Invalid file type: ${file.type}`);
      return NextResponse.json(
        { error: 'File must be a valid image (JPG, PNG, GIF, WebP)' },
        { status: 400 }
      );
    }
    console.log('[/api/upload] File type validated');

    // Validate file size (10MB max)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      console.log(`[/api/upload] File size exceeds limit: ${file.size}`);
      return NextResponse.json(
        { error: 'File size must be less than 10MB' },
        { status: 400 }
      );
    }
    console.log('[/api/upload] File size validated');

    // Create uploads directory if it doesn't exist
    const uploadsDir = join(process.cwd(), 'public/uploads');
    try {
      await mkdir(uploadsDir, { recursive: true });
      console.log(`[/api/upload] Ensured uploads directory exists: ${uploadsDir}`);
    } catch (err) {
      // Directory already exists or cannot be created
      console.error('[/api/upload] Error creating uploads directory:', err);
    }

    // Generate unique filename
    const fileExtension = file.name.split('.').pop();
    const fileName = `${uuidv4()}.${fileExtension}`;
    const filePath = join(uploadsDir, fileName);
    console.log(`[/api/upload] Generated filename: ${fileName}, full path: ${filePath}`);

    // Convert file to buffer and save it
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    console.log('[/api/upload] Writing file to disk');
    await writeFile(filePath, buffer);
    console.log('[/api/upload] File written successfully');

    // Return the URL to the saved file
    const fileUrl = `/uploads/${fileName}`;
    console.log(`[/api/upload] File saved, returning URL: ${fileUrl}`);
    
    return NextResponse.json({ url: fileUrl });
  } catch (error) {
    console.error('[/api/upload] Upload error:', error);
    return NextResponse.json(
      { error: 'Error uploading file' },
      { status: 500 }
    );
  }
}