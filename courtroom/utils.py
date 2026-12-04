import re
import time

import groq


class CourtroomRateLimitError(RuntimeError):
    """Raised when Groq rate or token limits prevent completing a courtroom step."""


_PDF_NOISE_RE = re.compile(
    r"^(?:THE CONSTITUTION OF\s+INDIA|\(Part\s+[IVXLC]+[^)]*\)|\d+)$",
    re.IGNORECASE,
)


def _normalize_text(text: str) -> str:
    """Collapse PDF line-wrap noise and redundant whitespace while keeping structure."""
    lines = []
    for raw_line in text.splitlines():
        line = re.sub(r"[ \t]+", " ", raw_line).strip()
        if not line or _PDF_NOISE_RE.match(line):
            continue
        lines.append(line)
    return " ".join(lines)


def _dedupe_against_seen(text: str, seen_sentences: set[str]) -> str:
    """Remove sentences already seen in earlier passages or the case statement."""
    sentences = re.split(r"(?<=[.!?])\s+", text)
    kept = []
    for sentence in sentences:
        norm = re.sub(r"\W+", "", sentence.lower())
        if len(norm) > 25 and norm in seen_sentences:
            continue
        if len(norm) > 25:
            seen_sentences.add(norm)
        kept.append(sentence)
    return " ".join(kept).strip()


def format_legal_context(
    legal_context: list,
    case_description: str = "",
    include_source: bool = True,
    max_chars: int = 2400,
) -> str:
    """Format and deduplicate retrieved constitutional passages for LLM prompts."""
    if not legal_context:
        return "No relevant constitutional passages retrieved."

    seen_sentences: set[str] = set()
    if case_description:
        for sentence in re.split(r"(?<=[.!?])\s+", case_description):
            norm = re.sub(r"\W+", "", sentence.lower())
            if len(norm) > 25:
                seen_sentences.add(norm)

    seen_passages: set[str] = set()
    formatted_passages: list[str] = []
    total_chars = 0

    for item in legal_context:
        if isinstance(item, dict):
            raw_content = item.get("content") or item.get("description") or ""
            if not isinstance(raw_content, str):
                raw_content = ""

            cleaned = _normalize_text(raw_content)
            cleaned = _dedupe_against_seen(cleaned, seen_sentences)
            if not cleaned:
                continue

            passage_key = re.sub(r"\W+", "", cleaned.lower())
            if passage_key in seen_passages:
                continue
            seen_passages.add(passage_key)

            prefix_parts = []
            article = item.get("article")
            if article:
                prefix_parts.append(str(article).strip())
            page = item.get("page")
            if include_source and page is not None:
                prefix_parts.append(f"p.{page}")
            elif include_source and item.get("source"):
                prefix_parts.append(str(item["source"]).strip())

            prefix = f"[{' | '.join(prefix_parts)}] " if prefix_parts else ""
            entry = f"{prefix}{cleaned}"
        elif isinstance(item, str) and item.strip():
            cleaned = _dedupe_against_seen(_normalize_text(item), seen_sentences)
            if not cleaned:
                continue
            passage_key = re.sub(r"\W+", "", cleaned.lower())
            if passage_key in seen_passages:
                continue
            seen_passages.add(passage_key)
            entry = cleaned
        else:
            continue

        remaining = max_chars - total_chars
        if remaining <= 80:
            break
        if len(entry) > remaining:
            entry = entry[: remaining - 3].rsplit(" ", 1)[0] + "..."

        formatted_passages.append(entry)
        total_chars += len(entry) + 2

    if not formatted_passages:
        return "No relevant constitutional passages retrieved."

    return "\n\n".join(formatted_passages)


def _parse_retry_after(err: groq.APIStatusError) -> float | None:
    response = getattr(err, "response", None)
    headers = getattr(response, "headers", None) if response is not None else None
    if not headers:
        return None
    raw = headers.get("retry-after")
    if raw is None:
        return None
    try:
        return max(1.0, float(raw))
    except (TypeError, ValueError):
        return None


def create_chat_completion(
    client: groq.Groq,
    *,
    model: str,
    messages: list[dict[str, str]],
    temperature: float,
    max_completion_tokens: int,
    reasoning_effort: str | None = "low",
    include_reasoning: bool | None = False,
    max_retries: int = 2,
):
    """Call Groq chat completions with retry/backoff for 429 and clear errors for 413."""
    kwargs = {
        "model": model,
        "messages": messages,
        "temperature": temperature,
        "max_completion_tokens": max_completion_tokens,
    }
    if reasoning_effort is not None:
        kwargs["reasoning_effort"] = reasoning_effort
    if include_reasoning is not None:
        kwargs["include_reasoning"] = include_reasoning

    for attempt in range(max_retries + 1):
        try:
            return client.chat.completions.create(**kwargs)
        except groq.RateLimitError as err:
            if attempt >= max_retries:
                raise CourtroomRateLimitError(
                    f"Groq rate limit exceeded for model {model}. Please wait briefly and retry."
                ) from err
            delay = min(_parse_retry_after(err) or (5.0 * (attempt + 1)), 30.0)
            time.sleep(delay)
        except groq.APIStatusError as err:
            if err.status_code == 413:
                raise CourtroomRateLimitError(
                    f"Request exceeded Groq token limit for model {model}: {err}"
                ) from err
            raise
