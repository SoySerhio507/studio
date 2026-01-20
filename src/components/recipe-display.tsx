import { Card, CardHeader, CardTitle, CardContent } from './ui/card';

interface RecipeDisplayProps {
  recipe: string;
}

function parseRecipe(recipeText: string) {
  const headers = ["Ingredients:", "Instructions:", "Directions:"];
  let sections: { [key: string]: string[] } = {};
  let currentHeader = "title";
  sections[currentHeader] = [];

  const lines = recipeText.split('\n').filter(line => line.trim() !== '');

  let recipeTitle = lines.length > 0 && !headers.some(h => lines[0].trim().toLowerCase().startsWith(h.toLowerCase())) ? lines.shift() : "Generated Recipe";
  
  if(recipeTitle && recipeTitle.startsWith('"') && recipeTitle.endsWith('"')) {
    recipeTitle = recipeTitle.slice(1, -1);
  }


  for (const line of lines) {
    const foundHeader = headers.find(h => line.trim().toLowerCase().startsWith(h.toLowerCase()));
    if (foundHeader) {
      currentHeader = foundHeader.replace(":", "").toLowerCase();
      if (!sections[currentHeader]) {
        sections[currentHeader] = [];
      }
      const restOfLine = line.substring(foundHeader.length).trim();
      if(restOfLine) sections[currentHeader].push(restOfLine);
    } else if (sections[currentHeader]) {
      sections[currentHeader].push(line);
    } else {
      if(!sections.instructions) sections.instructions = [];
      sections.instructions.push(line);
    }
  }

  const ingredients = sections.ingredients || [];
  let instructions = sections.instructions || sections.directions || [];
  
  // Clean up instructions if they are empty
  if (instructions.length === 1 && instructions[0].trim() === '') {
    instructions = [];
  }

  return {
    title: recipeTitle,
    ingredients,
    instructions,
  };
}


export function RecipeDisplay({ recipe }: RecipeDisplayProps) {
  const { title, ingredients, instructions } = parseRecipe(recipe);

  if (ingredients.length === 0 && instructions.length === 0) {
      return (
        <div className="text-center text-muted-foreground py-12">
            <p>Could not generate a valid recipe for this dish. Please try another.</p>
        </div>
      )
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <h2 className="font-headline text-2xl font-bold">{title}</h2>
      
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
                if (cleanStep.length < 50 && !cleanStep.endsWith('.') && cleanStep.length > 0 && !cleanStep.includes(':')) {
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
