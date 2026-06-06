import google.generativeai as genai
import os

# ✅ Load your API key (you can also hardcode it here if needed)
genai.configure(api_key="AIzaSyCkssXJp3IQUuaj8rZ8XzIP0dGblvQAWE8")

# ✅ Initialize the latest Gemini model
model = genai.GenerativeModel("gemini-2.5-flash")

print("Chatbot is ready! Type 'exit' to quit.\n")

# ✅ Create a chat session
chat = model.start_chat()

while True:
    user_input = input("You: ")
    if user_input.lower() in ["exit", "quit"]:
        print("Chatbot: Goodbye!")
        break

    try:
        response = chat.send_message(user_input)
        print("Chatbot:", response.text)
    except Exception as e:
        print("Error:", e)
