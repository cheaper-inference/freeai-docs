#!/bin/sh
set -eu
: "${FREEAI_API_KEY:?Set FREEAI_API_KEY before starting Aider}"
export AIDER_OPENAI_API_KEY="$FREEAI_API_KEY"
exec aider --openai-api-base https://www.freeai.com/api/v1 \
  --alias freeai:openai/auto/coding:free \
  --model freeai --weak-model freeai --editor-model freeai "$@"
