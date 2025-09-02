from flask import Flask, request, jsonify
import requests
from flask_cors import CORS
import os

app = Flask(__name__)
CORS(app)  # Enable CORS for all origins

# Configuration - Get token from environment variable for security
HUGGINGFACE_API_TOKEN = os.environ.get("HF_API_TOKEN")
# Using an open-access model that doesn't require special permission
MODEL_URL = "https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.2"

@app.route('/generate', methods=['POST'])
def generate_flashcards():
    # Get and validate input
    notes = request.json.get('notes', '').strip()
    if not notes:
        return jsonify({"error": "No study notes provided."}), 400

    # Check if API token is configured
    if not HUGGINGFACE_API_TOKEN:
        return jsonify({"error": "Hugging Face API token is not configured. Please set the HF_API_TOKEN environment variable."}), 500

    # Prepare headers for the Hugging Face API request
    headers = {
        "Authorization": f"Bearer {HUGGINGFACE_API_TOKEN}",
        "Content-Type": "application/json"
    }

    # Craft the prompt for the model
    prompt = f"""Generate 5-10 flashcard-style question and answer pairs from the following study notes. 
Format each pair exactly as follows:
Q: [Your question here]
A: [Your answer here]

Ensure questions test key concepts and answers are accurate and concise.

Study Notes:
{notes}

Flashcards:
"""

    # Define the payload for the API call
    payload = {
        "inputs": prompt,
        "parameters": {
            "max_new_tokens": 600,      # Increased for multiple Q&A pairs
            "temperature": 0.7,         # Balance creativity and focus
            "do_sample": True,          # Allow sampling for variety
            "top_p": 0.9,               # Nucleus sampling parameter
            "return_full_text": False   # Only return generated text
        },
        "options": {
            "wait_for_model": True,     # Wait if model is loading
            "use_cache": True           # Use cache for faster responses
        }
    }

    try:
        # Make the request to Hugging Face
        response = requests.post(MODEL_URL, headers=headers, json=payload)
        response.raise_for_status()  # Raise exception for bad status codes
        result = response.json()

        # Extract the generated text from the response
        generated_text = ""
        if isinstance(result, list) and len(result) > 0:
            # Handle different possible response formats
            if 'generated_text' in result[0]:
                generated_text = result[0]['generated_text']
            elif 'summary_text' in result[0]:
                generated_text = result[0]['summary_text']
        elif isinstance(result, dict) and 'generated_text' in result:
            generated_text = result['generated_text']
        else:
            # Log unexpected format for debugging
            print(f"Unexpected API response format: {result}")
            return jsonify({"error": "Received unexpected format from AI service."}), 500

        # Parse the generated text into Q&A pairs
        flashcards = []
        lines = generated_text.split('\n')
        
        current_question = None
        current_answer = None
        
        for line in lines:
            line = line.strip()
            if line.startswith('Q:'):
                # If we were building a pair, save it
                if current_question and current_answer:
                    flashcards.append({
                        "question": current_question, 
                        "answer": current_answer
                    })
                # Start new question
                current_question = line[2:].strip().lstrip(':').strip()
                current_answer = None
            elif line.startswith('A:'):
                # Set answer for current question
                current_answer = line[2:].strip().lstrip(':').strip()
            elif current_answer is not None:
                # Multi-line answer - append to current answer
                current_answer += " " + line
            elif current_question is not None and line:
                # Multi-line question - append to current question
                current_question += " " + line

        # Add the last pair if it exists
        if current_question and current_answer:
            flashcards.append({
                "question": current_question, 
                "answer": current_answer
            })

        # Validate that we actually got some flashcards
        if not flashcards:
            return jsonify({
                "error": "The AI generated text, but no flashcards could be parsed. The model might not have followed the formatting instructions. Try again with more specific notes.",
                "raw_output": generated_text  # For debugging
            }), 500

        return jsonify(flashcards)

    except requests.exceptions.HTTPError as http_err:
        # Handle HTTP errors from Hugging Face API
        try:
            error_data = response.json()
            if 'error' in error_data:
                error_msg = f"Hugging Face API Error: {error_data['error']}"
            elif 'estimated_time' in error_data:
                error_msg = f"Model is loading. Please try again in {error_data['estimated_time']} seconds."
            else:
                error_msg = f"HTTP Error: {http_err}"
        except:
            error_msg = f"HTTP Error: {http_err}"
        
        print(f"API Error: {error_msg}")
        return jsonify({"error": error_msg}), response.status_code

    except requests.exceptions.RequestException as req_err:
        # Handle network-related errors
        error_msg = f"Network error: {req_err}"
        print(f"Network Error: {error_msg}")
        return jsonify({"error": error_msg}), 500

    except Exception as e:
        # Handle any other unexpected errors
        error_msg = f"Unexpected error: {str(e)}"
        print(f"Unexpected Error: {error_msg}")
        return jsonify({"error": "An internal server error occurred. Please try again later."}), 500

@app.route('/health', methods=['GET'])
def health_check():
    """Simple health check endpoint"""
    return jsonify({"status": "ok", "model": "Mistral-7B-Instruct-v0.2"})

if __name__ == '__main__':
    # Check if token is set when running locally
    if not HUGGINGFACE_API_TOKEN:
        print("Warning: HF_API_TOKEN environment variable is not set.")
        print("Please set it with: export HF_API_TOKEN='your_token_here'")
    
    # Run the application
    app.run(host='0.0.0.0', port=5000, debug=True)