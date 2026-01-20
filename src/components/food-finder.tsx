'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import { Loader2, Salad, Sparkles, Upload } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { identifyFoodAndGenerateRecipe, type IdentifyFoodAndGenerateRecipeOutput } from '@/ai/flows/identify-food-and-generate-recipe';
import { CameraCapture } from '@/components/camera-capture';
import { RecipeDisplay } from '@/components/recipe-display';
import { Skeleton } from '@/components/ui/skeleton';

export function FoodFinder() {
  const [image, setImage] = useState<string | null>(null);
  const [recipeOutput, setRecipeOutput] = useState<IdentifyFoodAndGenerateRecipeOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setRecipeOutput(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFindRecipe = async () => {
    if (!image) {
      toast({
        title: 'No Image Selected',
        description: 'Please upload or take a picture first.',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);
    setRecipeOutput(null);

    try {
      const result = await identifyFoodAndGenerateRecipe({ photoDataUri: image });
      setRecipeOutput(result);
    } catch (error) {
      console.error('Error generating recipe:', error);
      toast({
        title: 'An Error Occurred',
        description: 'Failed to generate a recipe. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleImageFromCamera = (imageDataUri: string) => {
    setImage(imageDataUri);
    setRecipeOutput(null);
  }

  const reset = () => {
    setImage(null);
    setRecipeOutput(null);
    if(fileInputRef.current) {
        fileInputRef.current.value = "";
    }
  }

  return (
    <div className="container mx-auto p-4 md:p-6 lg:p-8">
      <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-start">
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="font-headline text-2xl">Upload Your Food Photo</CardTitle>
            <CardDescription>Let's see what you've got cooking!</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="w-full aspect-video rounded-lg border-2 border-dashed border-border flex items-center justify-center bg-card/50 overflow-hidden">
              {image ? (
                <div className="relative w-full h-full">
                  <Image src={image} alt="Food preview" fill className="object-contain" />
                </div>
              ) : (
                <div className="text-center text-muted-foreground p-4">
                  <Salad className="mx-auto h-12 w-12 mb-2" />
                  <p>Image preview will appear here</p>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
                <Upload className="mr-2 h-4 w-4" />
                Upload Photo
              </Button>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*"
                className="hidden"
              />
              <CameraCapture onCapture={handleImageFromCamera} />
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
                <Button onClick={handleFindRecipe} disabled={isLoading || !image} className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">
                {isLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                    <Sparkles className="mr-2 h-4 w-4" />
                )}
                {isLoading ? 'Generating...' : 'Find Recipe'}
                </Button>
                {image && (
                    <Button variant="ghost" onClick={reset} className="w-full sm:w-auto">
                        Reset
                    </Button>
                )}
            </div>
          </CardContent>
        </Card>

        <div className="lg:sticky lg:top-24">
          <Card className="shadow-lg min-h-[300px]">
            <CardHeader>
              <CardTitle className="font-headline text-2xl">Your Generated Recipe</CardTitle>
              <CardDescription>Bon appétit! Here's a recipe just for you.</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <RecipeSkeleton />
              ) : recipeOutput ? (
                <RecipeDisplay {...recipeOutput} />
              ) : (
                <div className="flex flex-col items-center justify-center text-center text-muted-foreground py-12">
                  <Sparkles className="h-16 w-16 mb-4 text-primary" />
                  <p className="font-medium">Your recipe will appear here.</p>
                  <p className="text-sm">Upload a photo to get started!</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

const RecipeSkeleton = () => (
    <div className="space-y-6">
        <Skeleton className="w-full aspect-video rounded-lg" />
        <div className="space-y-2">
            <Skeleton className="h-6 w-1/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
        </div>
        <div className="space-y-2">
            <Skeleton className="h-6 w-1/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-full" />
        </div>
    </div>
)
