import axios from 'axios';

/**
 * Send code diff to Hugging Face CodeReviewer model for review
 */
export async function reviewWithCodeReviewer(diffText, model = 'microsoft/codereviewer', hfToken) {
  if (!hfToken) {
    throw new Error('HF_TOKEN is required');
  }

  if (!diffText || diffText.trim().length === 0) {
    throw new Error('Diff text cannot be empty');
  }

  const apiUrl = `https://api-inference.huggingface.co/models/${model}`;

  try {
    console.log(`🤖 Sending diff to CodeReviewer model (${model})...`);
    console.log(`📊 Diff size: ${diffText.length} characters`);

    const response = await axios.post(
      apiUrl,
      { inputs: diffText },
      {
        headers: {
          'Authorization': `Bearer ${hfToken}`,
          'Content-Type': 'application/json',
        },
        timeout: 60000, // 60 second timeout (free tier can be slow)
      }
    );

    // Handle different response formats
    let generatedText = '';
    
    if (Array.isArray(response.data)) {
      // Some models return array format
      generatedText = response.data[0]?.generated_text || response.data[0]?.text || '';
    } else if (response.data.generated_text) {
      // Standard format
      generatedText = response.data.generated_text;
    } else if (response.data.text) {
      // Alternative format
      generatedText = response.data.text;
    } else {
      console.warn('⚠️  Unexpected response format:', response.data);
      generatedText = JSON.stringify(response.data);
    }

    // Clean up the generated text
    generatedText = cleanGeneratedText(generatedText, diffText);

    console.log(`✅ Received review from model (${generatedText.length} chars)`);
    return generatedText;
  } catch (error) {
    if (error.response) {
      // API error response
      const status = error.response.status;
      const message = error.response.data?.error || error.message;
      
      if (status === 503) {
        // Model is loading (free tier)
        throw new Error('Model is currently loading. Please wait a few seconds and retry.');
      } else if (status === 429) {
        throw new Error('Rate limit exceeded. Please try again later.');
      } else {
        throw new Error(`Hugging Face API error (${status}): ${message}`);
      }
    } else if (error.code === 'ECONNABORTED') {
      throw new Error('Request timeout. The model may be taking longer than expected.');
    } else {
      throw new Error(`Failed to get review from Hugging Face: ${error.message}`);
    }
  }
}

/**
 * Clean and format the generated text from the model
 */
function cleanGeneratedText(generatedText, originalDiff) {
  if (!generatedText) {
    return 'No review generated.';
  }

  // Remove the original diff if it's included in the response (common with text generation models)
  let cleaned = generatedText;
  
  // Try to extract only the review part (everything after the diff)
  if (cleaned.includes(originalDiff.substring(0, 100))) {
    const diffIndex = cleaned.indexOf(originalDiff.substring(0, 100));
    if (diffIndex > 0) {
      cleaned = cleaned.substring(diffIndex + originalDiff.length).trim();
    }
  }

  // Remove any trailing special tokens or artifacts
  cleaned = cleaned
    .replace(/<\|endoftext\|>/g, '')
    .replace(/<\|review\|>/g, '')
    .replace(/<\|diff\|>/g, '')
    .trim();

  // If cleaned text is empty or too short, use original
  if (cleaned.length < 10) {
    cleaned = generatedText.trim();
  }

  return cleaned || 'Review generated successfully.';
}

