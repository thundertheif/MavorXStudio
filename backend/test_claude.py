import os
from dotenv import load_dotenv
import anthropic

# Load .env
load_dotenv()

# Create Claude client
client = anthropic.Anthropic(
    api_key=os.getenv("CLAUDE_API_KEY")
)

def test_claude():
    response = client.messages.create(
        model="claude-3-5-sonnet-20241022",
        max_tokens=500,
        messages=[
            {
                "role": "user",
                "content": "Hello Claude! Give me a short AI summary."
            }
        ]
    )

    print("\n--- Claude Response ---")
    print(response.content[0].text)

if __name__ == "__main__":
    test_claude()
