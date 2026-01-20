'use client';

import { useState } from 'react';
import { Loader2, Sparkles, ChefHat } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { generateItalianRecipe, type GenerateItalianRecipeOutput } from '@/ai/flows/identify-food-and-generate-recipe';
import { RecipeDisplay } from '@/components/recipe-display';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';

export function FoodFinder() {
  const [dishName, setDishName] = useState('');
  const [recipeOutput, setRecipeOutput] = useState<GenerateItalianRecipeOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleFindRecipe = async () => {
    if (!dishName) {
      toast({
        title: 'No Dish Name',
        description: 'Please enter an Italian dish name first.',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);
    setRecipeOutput(null);

    try {
      const result = await generateItalianRecipe({ dishName });
      setRecipeOutput(result);
      if (result && !result.isItalian) {
        toast({
            title: 'Not an Italian Dish',
            description: `"${dishName}" doesn't seem to be an Italian dish. Please try another one.`,
            variant: 'destructive',
        });
      }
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

  const reset = () => {
    setDishName('');
    setRecipeOutput(null);
  }

  return (
    <div className="container mx-auto p-4 md:p-6 lg:p-8">
      <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-start">
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="font-headline text-2xl">Find an Italian Recipe</CardTitle>
            <CardDescription>Enter the name of an Italian dish to get a recipe.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
                <Input
                    type="text"
                    placeholder="e.g., Spaghetti Carbonara"
                    value={dishName}
                    onChange={(e) => {
                        setDishName(e.target.value);
                        if(recipeOutput) setRecipeOutput(null);
                    }}
                    onKeyDown={(e) => e.key === 'Enter' && handleFindRecipe()}
                />
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
                <Button onClick={handleFindRecipe} disabled={isLoading || !dishName} className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">
                {isLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                    <Sparkles className="mr-2 h-4 w-4" />
                )}
                {isLoading ? 'Generating...' : 'Find Recipe'}
                </Button>
                {dishName && (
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
              <CardDescription>Buon appetito! Here's a recipe just for you.</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <RecipeSkeleton />
              ) : recipeOutput && recipeOutput.isItalian && recipeOutput.recipe ? (
                <RecipeDisplay recipe={recipeOutput.recipe} />
              ) : (
                <div className="flex flex-col items-center justify-center text-center text-muted-foreground py-12">
                  <ChefHat className="h-16 w-16 mb-4 text-primary" />
                  <p className="font-medium">Your recipe will appear here.</p>
                  <p className="text-sm">Enter a dish name to get started!</p>
                  {recipeOutput && !recipeOutput.isItalian && (
                    <Alert variant="destructive" className="mt-4">
                        <AlertTitle>Not an Italian Dish</AlertTitle>
                        <AlertDescription>
                            The dish you entered is not recognized as Italian. Please try another.
                        </AlertDescription>
                    </Alert>
                  )}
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
        <Skeleton className="h-8 w-1/2" />
        <div className="space-y-2 pt-4">
            <Skeleton className="h-6 w-1/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
        </div>
        <div className="space-y-2 pt-4">
            <Skeleton className="h-6 w-1/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-full" />
        </div>
    </div>
)
