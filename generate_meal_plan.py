"""Ask Claude for a one-day meal plan and save it to meal_plan.json.

The plan is a small JSON data structure: one short description per meal.

    {"meals": {"breakfast": {"description": "..."},
               "lunch":     {"description": "..."},
               "dinner":    {"description": "..."},
               "snacks":    {"description": "..."}}}

Claude fills in the descriptions so that, across the whole day, the meals add up to the
daily serves recommended by the Australian Dietary Guidelines (the same targets as MAX in
js/state.js).

Setup:   pip install anthropic
         ant auth login            # or: set ANTHROPIC_API_KEY=...
Run:     python generate_meal_plan.py [output.json]
"""
import json
import sys
from pathlib import Path

import anthropic

MODEL = "claude-opus-5-5"
MEALS = ["breakfast", "lunch", "dinner", "snacks"]

# Recommended daily serves (adults), as used by the app.
DAILY_SERVES = [
    ("Grain (cereal) foods", 6),
    ("Vegetables and legumes/beans", 5),
    ("Lean meat and poultry, fish, eggs, tofu, nuts and seeds, and legumes/beans", 2.5),
    ("Milk, yoghurt, cheese and/or their alternatives", 2.5),
    ("Fruit", 2),
]


def empty_plan() -> dict:
    """The data structure: every meal with an empty description, ready to be filled in."""
    return {"meals": {meal: {"description": ""} for meal in MEALS}}


def response_schema() -> dict:
    """JSON schema for Claude's reply: the same shape as the plan, so the reply can be dropped straight in."""
    meal = {
        "type": "object",
        "properties": {"description": {"type": "string"}},
        "required": ["description"],
        "additionalProperties": False,
    }
    return {
        "type": "object",
        "properties": {
            "meals": {
                "type": "object",
                "properties": {m: meal for m in MEALS},
                "required": MEALS,
                "additionalProperties": False,
            }
        },
        "required": ["meals"],
        "additionalProperties": False,
    }


def build_prompt() -> str:
    targets = "\n".join(f"- {name}: {serves} serves" for name, serves in DAILY_SERVES)
    return (
        "Create a simple one-day meal plan for a healthy Australian adult, following the Australian "
        "Dietary Guidelines and the Australian Guide to Healthy Eating (standard serve sizes).\n\n"
        "Over the full day, breakfast + lunch + dinner + snacks together must provide exactly these serves "
        f"from the five food groups:\n{targets}\n\n"
        "Write one short description per meal (one or two sentences): name the foods and quantities, and "
        "end with the serves each food group contributes in that meal, e.g. "
        "'(grains 2, veg 0.5, fruit 1)'. Make sure the per-meal serves add up to the daily totals above. "
        "Use everyday Australian foods."
    )


def request_plan(client: anthropic.Anthropic) -> dict:
    response = client.beta.messages.create(
        model=MODEL,
        max_tokens=16000,
        messages=[{"role": "user", "content": build_prompt()}],
        output_config={"format": {"type": "json_schema", "schema": response_schema()}},
        # If the safety classifiers decline the request, re-run it on a fallback model server-side.
        betas=["server-side-fallback-2026-07-01"],
        fallbacks="default",
    )
    if response.stop_reason == "refusal":
        raise RuntimeError(f"Claude declined the request: {response.stop_details}")
    if response.stop_reason == "max_tokens":
        raise RuntimeError("The reply was cut off (max_tokens); no complete plan to save.")
    text = next((block.text for block in response.content if block.type == "text"), None)
    if text is None:
        raise RuntimeError("The reply contained no text block.")
    return json.loads(text)


def fill_plan(plan: dict, reply: dict) -> dict:
    """Store Claude's descriptions in the data structure."""
    for meal in MEALS:
        description = reply["meals"][meal]["description"].strip()
        if not description:
            raise ValueError(f"Claude returned an empty description for {meal}")
        plan["meals"][meal]["description"] = description
    return plan


def main() -> int:
    out = Path(sys.argv[1] if len(sys.argv) > 1 else "meal_plan.json")
    plan = empty_plan()
    try:
        client = anthropic.Anthropic()  # credentials: ANTHROPIC_API_KEY or an `ant auth login` profile
        reply = request_plan(client)
    except anthropic.AuthenticationError:
        print("Authentication failed: run `ant auth login` or set ANTHROPIC_API_KEY.", file=sys.stderr)
        return 1
    except anthropic.RateLimitError:
        print("Rate limited even after retries. Try again later.", file=sys.stderr)
        return 1
    except anthropic.APIStatusError as e:
        print(f"API error {e.status_code}: {e.message}", file=sys.stderr)
        return 1
    except anthropic.APIConnectionError:
        print("Network error: could not reach the API.", file=sys.stderr)
        return 1
    except anthropic.AnthropicError as e:  # e.g. no credentials configured
        print(f"Could not call the API: {e}", file=sys.stderr)
        return 1
    except (RuntimeError, KeyError, ValueError) as e:  # refusal, truncated or malformed reply
        print(f"Unusable reply: {e}", file=sys.stderr)
        return 1

    plan = fill_plan(plan, reply)
    out.write_text(json.dumps(plan, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Saved meal plan to {out.resolve()}")
    for meal in MEALS:
        print(f"  {meal}: {plan['meals'][meal]['description']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
