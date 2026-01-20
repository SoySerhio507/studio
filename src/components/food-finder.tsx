'use client';

import { useState } from 'react';
import { Loader2, Sparkles, ChefHat, Save, Printer, Eye, EyeOff } from 'lucide-react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { generateItalianRecipe, type GenerateItalianRecipeOutput } from '@/ai/flows/identify-food-and-generate-recipe';
import { RecipeDisplay } from '@/components/recipe-display';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { useUser, useFirestore } from '@/firebase';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

export function FoodFinder() {
  const [dishName, setDishName] = useState('');
  const [recipeOutput, setRecipeOutput] = useState<GenerateItalianRecipeOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isPublic, setIsPublic] = useState(true);
  const { toast } = useToast();
  const { user } = useUser();
  const firestore = useFirestore();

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

  const handleSaveRecipe = async () => {
    if (!user || !recipeOutput || !recipeOutput.recipe || !firestore) {
      return;
    }
    setIsSaving(true);
    try {
      const recipesCollection = collection(firestore, 'recipes');
      await addDoc(recipesCollection, {
        userId: user.uid,
        title: recipeOutput.recipe.title,
        ingredients: recipeOutput.recipe.ingredients,
        instructions: recipeOutput.recipe.instructions,
        isPublic,
        createdAt: serverTimestamp(),
      });
      toast({
        title: 'Recipe Saved!',
        description: 'Your recipe has been saved to your collection.',
      });
    } catch (error) {
      console.error('Error saving recipe:', error);
      toast({
        title: 'Save Failed',
        description: 'Could not save the recipe. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const reset = () => {
    setDishName('');
    setRecipeOutput(null);
  }

  const canSaveOrPrint = user && recipeOutput && recipeOutput.isItalian && recipeOutput.recipe;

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
                    onChange={(e) => setDishName(e.target.value)}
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
                {(dishName || recipeOutput) && (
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
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="font-headline text-2xl">Your Generated Recipe</CardTitle>
                  <CardDescription>Buon appetito! Here's a recipe just for you.</CardDescription>
                </div>
                {canSaveOrPrint && (
                   <div className="flex items-center gap-2 no-print">
                     <Button variant="outline" size="icon" onClick={handlePrint} disabled={isSaving}>
                       <Printer className="h-4 w-4" />
                       <span className="sr-only">Print</span>
                     </Button>
                   </div>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <RecipeSkeleton />
              ) : recipeOutput && recipeOutput.isItalian && recipeOutput.recipe ? (
                <div id="print-area">
                    <RecipeDisplay recipe={recipeOutput.recipe} />
                </div>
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
            {canSaveOrPrint && (
              <CardFooter className="flex-col items-start gap-4 pt-4 border-t no-print" data-noprint>
                <div className="flex items-center space-x-2">
                  <Switch id="is-public" checked={isPublic} onCheckedChange={setIsPublic} />
                  <Label htmlFor="is-public" className="flex items-center gap-2 text-sm text-muted-foreground">
                    {isPublic ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                    {isPublic ? 'Public' : 'Private'}
                  </Label>
                  <span className="text-xs text-muted-foreground">(Public recipes may appear in search)</span>
                </div>
                <Button onClick={handleSaveRecipe} disabled={isSaving} className="w-full">
                  {isSaving ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="mr-2 h-4 w-4" />
                  )}
                  {isSaving ? 'Saving...' : 'Save Recipe'}
                </Button>
              </CardFooter>
            )}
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
