import { type GenerateItalianRecipeOutput } from '@/ai/flows/identify-food-and-generate-recipe';

type Recipe = NonNullable<GenerateItalianRecipeOutput['recipe']>;

interface RecipeDisplayProps {
  recipe: Recipe;
}

export function RecipeDisplay({ recipe }: RecipeDisplayProps) {
  const { title, ingredients, instructions } = recipe;

  if (!recipe || (!ingredients || ingredients.length === 0) && (!instructions || instructions.length === 0)) {
      return (
        <div className="text-center text-muted-foreground py-12">
            <p>Could not generate a valid recipe for this dish. Please try another.</p>
        </div>
      )
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <h2 className="font-headline text-2xl font-bold">{title}</h2>
      
      {ingredients && ingredients.length > 0 && (
        <div className="space-y-2">
            <h3 className="font-headline text-xl font-bold">Ingredients</h3>
            <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                {ingredients.map((item, index) => <li key={index}>{item}</li>)}
            </ul>
        </div>
      )}

      {instructions && instructions.length > 0 && (
        <div className="space-y-2">
            <h3 className="font-headline text-xl font-bold">Instructions</h3>
            <div className="space-y-2 text-muted-foreground prose prose-sm max-w-none">
              {instructions.map((step, index) => (
                <p key={index}>{step}</p>
              ))}
            </div>
        </div>
      )}
    </div>
  );
}
