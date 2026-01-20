import Image from 'next/image';
import type { IdentifyFoodAndGenerateRecipeOutput } from '@/ai/flows/identify-food-and-generate-recipe';

function parseRecipe(recipeText: string) {
  const headers = ["Ingredients:", "Instructions:", "Directions:"];
  let sections: { [key: string]: string } = {};
  let currentHeader = "title";
  sections[currentHeader] = "";

  const lines = recipeText.split('\n');
  
  for (const line of lines) {
    const foundHeader = headers.find(h => line.trim().toLowerCase().startsWith(h.toLowerCase()));
    if (foundHeader) {
      currentHeader = foundHeader.replace(":", "").toLowerCase();
      sections[currentHeader] = line.substring(foundHeader.length).trim() + '\n';
    } else if (sections[currentHeader] !== undefined) {
      sections[currentHeader] += line + '\n';
    } else {
       sections[currentHeader] = line + '\n';
    }
  }

  const ingredients = sections.ingredients || "";
  const instructions = sections.instructions || sections.directions || "";
  const title = sections.title || "";
  
  const otherText = Object.keys(sections)
    .filter(key => !["ingredients", "instructions", "directions", "title"].includes(key))
    .map(key => sections[key])
    .join('\n');
    
  let mainContent = instructions || otherText.trim() || title.trim();

  // If we still don't have instructions, fallback to the original text minus ingredients
  if (!mainContent && recipeText.toLowerCase().includes("ingredients:")) {
     mainContent = recipeText.substring(recipeText.toLowerCase().indexOf("instructions:")).trim()
  } else if (!mainContent) {
     mainContent = recipeText;
  }
  
  return {
    ingredients: ingredients.split('\n').filter(line => line.trim() !== '' && line.trim() !== "Ingredients:"),
    instructions: mainContent.split('\n').filter(line => line.trim() !== '' && line.trim() !== "Instructions:" && line.trim() !== "Directions:"),
  };
}


export function RecipeDisplay({ foodIdentification, recipe, recipeImage }: IdentifyFoodAndGenerateRecipeOutput) {
  const { ingredients, instructions } = parseRecipe(recipe);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="relative w-full overflow-hidden rounded-lg shadow-md aspect-video">
        <Image src={recipeImage} alt="Generated recipe image" fill style={{objectFit: 'cover'}} sizes="(max-width: 768px) 100vw, 50vw" />
      </div>

      <div className="space-y-4">
        <h3 className="font-headline text-xl font-bold">Identified Food</h3>
        <p className="text-muted-foreground">{foodIdentification}</p>
      </div>
      
      {ingredients.length > 0 && (
        <div className="space-y-2">
            <h3 className="font-headline text-xl font-bold">Ingredients</h3>
            <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                {ingredients.map((item, index) => <li key={index}>{item.replace(/^- /, '')}</li>)}
            </ul>
        </div>
      )}

      {instructions.length > 0 && (
        <div className="space-y-2">
            <h3 className="font-headline text-xl font-bold">Instructions</h3>
            <div className="space-y-2 text-muted-foreground prose prose-sm max-w-none">
              {instructions.map((step, index) => {
                const cleanStep = step.replace(/^\d+\.\s*/, '').trim();
                // Check if the line is likely a sub-heading
                if (cleanStep.length < 50 && !cleanStep.endsWith('.') && cleanStep.length > 0) {
                    return <p key={index} className="font-bold text-foreground/80 mt-4">{cleanStep}</p>
                }
                return <p key={index}>{cleanStep}</p>
              })}
            </div>
        </div>
      )}
    </div>
  );
}
