import json
import logging

import anthropic

from app.config import settings

logger = logging.getLogger(__name__)


class ClaudeClient:
    def __init__(self):
        self.client = anthropic.Anthropic(api_key=settings.anthropic_api_key)
        self.model = "claude-sonnet-4-20250514"

    async def ask(self, system_prompt: str, user_message: str, max_tokens: int = 4096) -> str:
        try:
            response = self.client.messages.create(
                model=self.model,
                max_tokens=max_tokens,
                system=system_prompt,
                messages=[{"role": "user", "content": user_message}],
            )
            return response.content[0].text
        except Exception as e:
            logger.error(f"Claude API error: {e}")
            raise

    async def ask_json(self, system_prompt: str, user_message: str, max_tokens: int = 4096) -> dict:
        system_with_json = (
            f"{system_prompt}\n\n"
            "IMPORTANT: Respond ONLY with valid JSON. No markdown, no explanation, just JSON."
        )
        text = await self.ask(system_with_json, user_message, max_tokens)
        cleaned = text.strip()
        if cleaned.startswith("```"):
            cleaned = cleaned.split("\n", 1)[1].rsplit("```", 1)[0]
        return json.loads(cleaned)


claude_client = ClaudeClient()
