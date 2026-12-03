from types import SimpleNamespace
from unittest.mock import patch

import pytest
from pydantic import BaseModel

from qimah.providers import ProviderError, ProviderSettings, generate_structured, test_connection as check_connection


class Answer(BaseModel):
    answer: str


def settings(**kwargs):
    return ProviderSettings(provider="openai", model="example", api_key="secret", **kwargs)


def response(text='{"answer":"ok"}', total=12):
    return SimpleNamespace(choices=[SimpleNamespace(message=SimpleNamespace(content=text))], usage=SimpleNamespace(total_tokens=total))


def test_consent_is_required():
    with pytest.raises(ProviderError, match="consent"):
        generate_structured(settings(), "hello", Answer)


def test_structured_response_and_provider_switch():
    with patch("litellm.completion", return_value=response()) as call:
        result = generate_structured(settings(), "hello", Answer, consent=True)
        assert result.output.answer == "ok"
        assert call.call_args.kwargs["model"] == "openai/example"
        assert result.total_tokens == 12


def test_invalid_json_is_rejected():
    with patch("litellm.completion", return_value=response("not json")):
        with pytest.raises(ProviderError, match="structured"):
            generate_structured(settings(), "hello", Answer, consent=True)


def test_provider_error_does_not_leak_key():
    with patch("litellm.completion", side_effect=Exception("secret")):
        with pytest.raises(ProviderError) as exc:
            check_connection(settings())
        assert "secret" not in str(exc.value)


def test_budget_limits_output_tokens():
    with pytest.raises(ValueError):
        settings(max_tokens=100, token_budget=10)


def test_custom_requires_base_url():
    with pytest.raises(ValueError):
        ProviderSettings(provider="custom", model="x", api_key="secret")


def test_timeout_retries_once():
    Timeout = type("Timeout", (Exception,), {})
    with patch("litellm.completion", side_effect=Timeout("secret")) as call:
        with pytest.raises(ProviderError, match="timed out"):
            check_connection(settings())
        assert call.call_count == 2


def test_unknown_provider_is_rejected():
    with pytest.raises(ValueError):
        ProviderSettings(provider="unknown", model="example", api_key="secret")


def test_valid_response_with_wrong_schema_is_rejected():
    with patch("litellm.completion", return_value=response('{"wrong":"value"}')):
        with pytest.raises(ProviderError, match="structured"):
            generate_structured(settings(), "hello", Answer, consent=True)


def test_key_is_hidden_from_settings_repr():
    assert "secret" not in repr(settings())
