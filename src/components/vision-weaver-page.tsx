
'use client';

import { useState, useRef, useTransition, useCallback } from 'react';
import Image from 'next/image';
import { useToast } from '@/hooks/use-toast';
import { analyzeImage } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Eye, UploadCloud, Bot, Loader2, Sparkles, Image as ImageIcon } from 'lucide-react';

export default function VisionWeaverPage() {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [description, setDescription] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 4 * 1024 * 1024) { // 4MB limit
        toast({
            variant: "destructive",
            title: "Image too large",
            description: "Please upload an image smaller than 4MB.",
        });
        return;
      }
      setImageFile(file);
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);
      setDescription(null);
    }
  };

  const handleAnalyze = () => {
    if (!imageFile) return;

    const formData = new FormData();
    formData.append('image', imageFile);

    startTransition(async () => {
      const result = await analyzeImage(formData);
      if (result.success) {
        setDescription(result.description);
      } else {
        toast({
          variant: "destructive",
          title: "Analysis Failed",
          description: result.error,
        });
      }
    });
  };

  const handleReset = () => {
    setImageFile(null);
    setImagePreview(null);
    setDescription(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const TriggerUpload = useCallback(() => fileInputRef.current?.click(), []);

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-10 w-full border-b bg-background/80 backdrop-blur-sm">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6 md:px-8">
          <div className="flex items-center gap-2">
            <Eye className="h-7 w-7 text-primary" />
            <h1 className="font-headline text-xl font-bold tracking-tight sm:text-2xl">
              Vision Weaver
            </h1>
          </div>
        </div>
      </header>

      <main className="flex-grow container mx-auto p-4 sm:p-6 md:p-8">
        {!imageFile ? (
          <div className="flex h-full min-h-[60vh] items-center justify-center">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
              accept="image/png, image/jpeg, image/gif"
            />
            <div
              className="flex w-full max-w-2xl cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-card p-12 text-center transition-colors hover:border-primary hover:bg-secondary/50"
              onClick={TriggerUpload}
              onDrop={(e) => { e.preventDefault(); handleFileChange({ target: e.dataTransfer } as any); }}
              onDragOver={(e) => e.preventDefault()}
            >
              <UploadCloud className="mb-4 h-16 w-16 text-muted-foreground" />
              <h2 className="font-headline text-2xl font-semibold">Upload an Image</h2>
              <p className="mt-2 text-muted-foreground">
                Drag and drop or click to upload a file to be analyzed.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:items-start">
            <Card className="overflow-hidden shadow-lg">
              <CardHeader>
                <CardTitle className="font-headline flex items-center gap-2">
                    <ImageIcon className="h-5 w-5"/>
                    Your Image
                </CardTitle>
              </CardHeader>
              <CardContent>
                {imagePreview && (
                  <div className="aspect-video w-full overflow-hidden rounded-lg border">
                  <Image
                    src={imagePreview}
                    alt="Uploaded preview"
                    width={600}
                    height={400}
                    className="h-full w-full object-contain"
                  />
                  </div>
                )}
              </CardContent>
              <CardFooter className="flex-col items-stretch gap-4 sm:flex-row">
                <Button onClick={handleAnalyze} disabled={isPending} className="w-full sm:w-auto">
                  {isPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="mr-2 h-4 w-4" />
                  )}
                  {isPending ? 'Analyzing...' : 'Analyze Image'}
                </Button>
                <Button onClick={handleReset} variant="outline" className="w-full sm:w-auto">
                  Upload Another
                </Button>
              </CardFooter>
            </Card>

            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="font-headline flex items-center gap-2">
                  <Bot className="h-5 w-5 text-primary" />
                  AI Analysis
                </CardTitle>
                <CardDescription>
                  Here is what the AI found in your image.
                </CardDescription>
              </CardHeader>
              <CardContent className="min-h-[200px] text-base">
                {isPending ? (
                  <div className="space-y-4">
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-5/6" />
                  </div>
                ) : description ? (
                  <p className="leading-relaxed">{description}</p>
                ) : (
                  <p className="text-muted-foreground">
                    Click "Analyze Image" to generate a description.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </main>

      <footer className="w-full border-t">
        <div className="container mx-auto flex h-14 items-center justify-center px-4 sm:px-6 md:px-8">
            <p className="text-sm text-muted-foreground">
                Built with Vision Weaver.
            </p>
        </div>
      </footer>
    </div>
  );
}
