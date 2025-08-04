# OpenAI ChatGPT Web Application

A simple, modern web interface for interacting with OpenAI's ChatGPT API directly from your browser.

## Features

- 🎨 Modern, dark-themed UI with smooth animations
- 💬 Real-time chat interface with message history
- 🔑 Secure API key storage in localStorage
- 📱 Responsive design for mobile and desktop
- ⚡ Direct integration with OpenAI API
- 🧹 Clear chat functionality
- ⌨️ Enter key support for sending messages
- 🖼️ Free image generation (no API key required)

## Setup Instructions

1. **Get an OpenAI API Key:**
   - Visit [OpenAI's website](https://platform.openai.com/)
   - Sign up or log in to your account
   - Navigate to the API section
   - Create a new API key
   - **Important:** Keep your API key secure and never share it publicly

2. **Open the Application:**
   - Simply open `index.html` in your web browser
   - No server setup required - it works entirely in the browser

3. **Start Chatting:**
   - Enter your OpenAI API key in the first input field
   - Type your message in the textarea
   - Click "Send" or press Enter to send your message
   - Your API key will be saved locally for future use

## Usage

- **API Key:** Enter your OpenAI API key once, and it will be saved for future sessions
- **Message Input:** Type your questions or prompts in the textarea
- **Send:** Click the "Send" button or press Enter to send your message
- **Clear Chat:** Use the "Clear Chat" button to start a new conversation
- **Message History:** All messages in the current session are displayed with timestamps
- **Image Generation:** Use the free image generation section to create images without any API key

## Security Notes

- Your API key is stored locally in your browser's localStorage
- The application makes direct calls to OpenAI's API from your browser
- Never share your API key or commit it to version control
- Consider using environment variables for production deployments

## Technical Details

- **Frontend:** Pure HTML, CSS, and JavaScript
- **API:** OpenAI GPT-3.5-turbo model
- **Image Generation:** Placeholder.com, Picsum Photos, DiceBear Avatars, RoboHash
- **Storage:** Browser localStorage for API key persistence
- **Styling:** Modern CSS with dark theme and responsive design

## Troubleshooting

- **"Please enter your OpenAI API Key"**: Make sure you've entered a valid API key
- **"Error: Invalid API key"**: Check that your API key is correct and has sufficient credits
- **"Error: Rate limit exceeded"**: Wait a moment before sending another message
- **CORS errors**: This application should work without CORS issues as it makes direct API calls

## Image Generation Features

The application includes free image generation with multiple options:

- **Placeholder.com:** Generate colored placeholder images with custom text
- **Picsum Photos:** Get random high-quality images based on your prompt
- **DiceBear Avatars:** Generate unique avatars and character images
- **RoboHash:** Create robot avatars based on your description

All image generation options work without requiring any API keys and are completely free!

## Cost Information

- This application uses OpenAI's GPT-3.5-turbo model
- You will be charged according to OpenAI's pricing for API usage
- Monitor your usage in your OpenAI dashboard
- **Image generation is completely free** - no costs associated with image creation

## Browser Compatibility

- Chrome (recommended)
- Firefox
- Safari
- Edge

## License

This project is open source and available under the MIT License. 