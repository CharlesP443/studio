
'use server';
import { generateImageDescription } from '@/ai/flows/generate-image-description';

// Helper function to convert a file to a Base64 data URI
async function fileToDataUri(file: File): Promise<string> {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const base64 = buffer.toString('base64');
    return `data:${file.type};base64,${base64}`;
}


export async function analyzeImage(formData: FormData) {
  const file = formData.get('image') as File | null;

  if (!file) {
    return { success: false, error: 'No image provided.' };
  }
  
  try {
    const photoDataUri = await fileToDataUri(file);
    const result = await generateImageDescription({ photoDataUri });
    return { success: true, description: result.description };
  } catch (error) {
    console.error(error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
    return { success: false, error: `Failed to analyze the image. ${errorMessage}` };
  }
}
