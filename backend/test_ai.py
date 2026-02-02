import os
from dotenv import load_dotenv
from openai import OpenAI

# Load .env
load_dotenv()

# Create OpenAI client
client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

def test_openai():
    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[
            {"role": "user", "content": "Hello GPT! Give me a short AI summary."}
        ]
    )

    print("\n--- OpenAI GPT Response ---")
    print(response.choices[0].message.content)

if __name__ == "__main__":
    test_openai()
