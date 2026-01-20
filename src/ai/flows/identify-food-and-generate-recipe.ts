'use server';
/**
 * @fileOverview Identifies food in an image and generates a recipe and accompanying image.
 *
 * - identifyFoodAndGenerateRecipe - A function that handles the food identification and recipe generation process.
 * - IdentifyFoodAndGenerateRecipeInput - The input type for the identifyFoodAndGenerateRecipe function.
 * - IdentifyFoodAndGenerateRecipeOutput - The return type for the identifyFoodAndGenerateRecipe function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';
import wav from 'wav';

const IdentifyFoodAndGenerateRecipeInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of food, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type IdentifyFoodAndGenerateRecipeInput = z.infer<typeof IdentifyFoodAndGenerateRecipeInputSchema>;

const IdentifyFoodAndGenerateRecipeOutputSchema = z.object({
  foodIdentification: z.string().describe('The identified food items in the image.'),
  recipe: z.string().describe('A recipe based on the identified food items.'),
  recipeImage: z.string().describe('A data URI containing the generated image for the recipe.'),
});
export type IdentifyFoodAndGenerateRecipeOutput = z.infer<typeof IdentifyFoodAndGenerateRecipeOutputSchema>;

const generateDessertRecipe = ai.defineTool({
  name: 'generateDessertRecipe',
  description: 'Generates a random dessert recipe.',
  inputSchema: z.object({}),
  outputSchema: z.string(),
}, async () => {
  const { text } = await ai.generate({
    prompt: 'Generate a random dessert recipe, include ingredients and instructions.'
  });
  return text!;
});

export async function identifyFoodAndGenerateRecipe(input: IdentifyFoodAndGenerateRecipeInput): Promise<IdentifyFoodAndGenerateRecipeOutput> {
  return identifyFoodAndGenerateRecipeFlow(input);
}

const identifyFoodPrompt = ai.definePrompt({
  name: 'identifyFoodPrompt',
  input: {schema: IdentifyFoodAndGenerateRecipeInputSchema},
  output: {schema: z.object({foodIdentification: z.string()})},
  prompt: `You are an expert food identifier. Analyze the image and identify the food items present in it. Provide a comma-separated list of the identified food items.

   Image: {{media url=photoDataUri}}`,
});

const generateRecipePrompt = ai.definePrompt({
  name: 'generateRecipePrompt',
  input: {schema: z.object({foodIdentification: z.string()})},
  output: {schema: z.object({recipe: z.string()})},
  prompt: `You are a world-class chef. Given the following food items, generate a delicious and easy-to-follow recipe. The recipe should include a list of ingredients and step-by-step instructions.

Identified Food Items: {{{foodIdentification}}}`, 
});

const generateRecipeImagePrompt = ai.definePrompt({
  name: 'generateRecipeImagePrompt',
  input: {schema: z.object({recipe: z.string()})},
  output: {schema: z.object({recipeImage: z.string()})},
  prompt: `Generate a visually appealing image of the following recipe. The image should be photorealistic and appetizing.

Recipe: {{{recipe}}}`,
});

const identifyFoodAndGenerateRecipeFlow = ai.defineFlow(
  {
    name: 'identifyFoodAndGenerateRecipeFlow',
    inputSchema: IdentifyFoodAndGenerateRecipeInputSchema,
    outputSchema: IdentifyFoodAndGenerateRecipeOutputSchema,
  },
  async input => {
    const {output: foodOutput} = await identifyFoodPrompt(input);

    let recipeOutput;
    if (foodOutput && foodOutput.foodIdentification) {
      const { output } = await generateRecipePrompt(foodOutput);
      recipeOutput = output;
    } else {
      const dessertRecipe = await generateDessertRecipe({});
      recipeOutput = {recipe: dessertRecipe};
    }

    if (!recipeOutput?.recipe) {
      throw new Error('Failed to generate recipe.');
    }

    const imageGenerationResult = await ai.generate({
      model: 'googleai/gemini-2.5-flash-image-preview',
      prompt: [
        {
          text: `Generate a visually appealing image of the following recipe. The image should be photorealistic and appetizing.

Recipe: ${recipeOutput.recipe}`,
        },
      ],
      config: {
        responseModalities: ['IMAGE', 'TEXT'],
      },
    });

    if (!imageGenerationResult.media || !imageGenerationResult.media.url) {
      throw new Error('Failed to generate image.');
    }

    return {
      foodIdentification: foodOutput?.foodIdentification || 'No food identified.',
      recipe: recipeOutput.recipe,
      recipeImage: imageGenerationResult.media.url,
    };
  }
);
