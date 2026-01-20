'use server';
/**
 * @fileOverview Generates a recipe for a given Italian dish.
 *
 * - generateItalianRecipe - A function that generates a recipe if the provided dish is Italian.
 * - GenerateItalianRecipeInput - The input type for the generateItalianRecipe function.
 * - GenerateItalianRecipeOutput - The return type for the generateItalianRecipe function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateItalianRecipeInputSchema = z.object({
  dishName: z.string().describe('The name of a potential Italian dish.'),
});
export type GenerateItalianRecipeInput = z.infer<typeof GenerateItalianRecipeInputSchema>;

const RecipeSchema = z.object({
    title: z.string().describe("The title of the recipe."),
    ingredients: z.array(z.string()).describe("A list of ingredients for the recipe."),
    instructions: z.array(z.string()).describe("A list of step-by-step instructions for the recipe."),
});

const GenerateItalianRecipeOutputSchema = z.object({
  isItalian: z.boolean().describe('Whether or not the dish is Italian.'),
  recipe: RecipeSchema.nullable().describe('The recipe for the dish. Null if not Italian.'),
});
export type GenerateItalianRecipeOutput = z.infer<typeof GenerateItalianRecipeOutputSchema>;

export async function generateItalianRecipe(input: GenerateItalianRecipeInput): Promise<GenerateItalianRecipeOutput> {
  return generateItalianRecipeFlow(input);
}

const italianRecipePrompt = ai.definePrompt({
  name: 'italianRecipePrompt',
  input: {schema: GenerateItalianRecipeInputSchema},
  output: {schema: GenerateItalianRecipeOutputSchema},
  prompt: `You are an expert Italian chef. The user will provide a dish name.
Determine if the dish "{{{dishName}}}" is an authentic Italian dish.

If it is an Italian dish, provide a recipe for it with a title, a list of ingredients, and a list of instructions.
If it is not an Italian dish, the recipe field should be null.

Respond with JSON.`,
});

const generateItalianRecipeFlow = ai.defineFlow(
  {
    name: 'generateItalianRecipeFlow',
    inputSchema: GenerateItalianRecipeInputSchema,
    outputSchema: GenerateItalianRecipeOutputSchema,
  },
  async input => {
    if (!input.dishName || input.dishName.trim() === '') {
        return { isItalian: false, recipe: null };
    }
    
    const {output} = await italianRecipePrompt(input);

    if (!output) {
        throw new Error('Failed to get a response from the AI model.');
    }

    return output;
  }
);
