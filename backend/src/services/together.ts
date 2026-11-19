interface ImageGenOptions {
  prompt: string;
  negativePrompt?: string;
  width?: number;
  height?: number;
}

interface ImageGenResult {
  imageUrl: string;
  model: string;
}

function getTogetherApiKey(): string {
  const apiKey = process.env.TOGETHER_API_KEY;

  if (!apiKey || apiKey === 'your_key_here') {
    throw new Error('TOGETHER_API_KEY is not configured. Set it in backend/.env');
  }

  return apiKey;
}

export async function generateImage(options: ImageGenOptions): Promise<ImageGenResult> {
  const apiKey = getTogetherApiKey();
  const { prompt, negativePrompt = '', width = 1024, height = 1024 } = options;

  // Validate dimensions
  if (width < 256 || width > 2048 || height < 256 || height > 2048) {
    throw new Error('Image dimensions must be between 256 and 2048 pixels.');
  }

  const response = await fetch('https://api.together.xyz/v1/images/generations', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'stabilityai/stable-diffusion-xl-base-1.0',
      prompt,
      negative_prompt: negativePrompt || 'blurry, low quality, distorted, deformed, watermark, text',
      width,
      height,
      num_images: 1,
      steps: 28,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Together AI error (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  const imageUrl = data.data?.[0]?.url;

  if (!imageUrl) {
    throw new Error('No image URL returned from Together AI');
  }

  return { imageUrl, model: 'stable-diffusion-xl-base-1.0' };
}