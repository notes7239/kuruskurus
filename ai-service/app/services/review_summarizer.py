import logging

from app.services.claude_client import claude_client

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """Sen bir ürün yorum analiz uzmanısın. Verilen yorumları analiz edip özet çıkarıyorsun.

Yanıt olarak JSON döndür:
{
  "overall_sentiment": "positive|negative|mixed",
  "score": 1-5 arası,
  "pros": ["artı 1", "artı 2", ...],
  "cons": ["eksi 1", "eksi 2", ...],
  "summary": "Genel değerlendirme özeti",
  "review_count": toplam yorum sayısı
}"""


class ReviewSummarizer:
    async def summarize(self, reviews: list[str]) -> dict:
        if not reviews:
            return {"error": "No reviews provided"}

        numbered = "\n".join([f"{i+1}. {r}" for i, r in enumerate(reviews)])

        user_message = (
            f"Aşağıdaki {len(reviews)} yorumu analiz et:\n\n"
            f"{numbered}\n\n"
            f"Artıları, eksileri ve genel değerlendirmeyi özetle."
        )

        return await claude_client.ask_json(SYSTEM_PROMPT, user_message)


review_summarizer = ReviewSummarizer()
