#!/bin/bash
set -a
DB_URL="jdbc:postgresql://localhost:5432/contest_db"
DB_USERNAME="ssafy"
DB_PASSWORD="ssafy"
JWT_SECRET="dGhpcyBpcyBhIHZlcnkgbG9uZyBhbmQgc2VjdXJlIHNlY3JldCBrZXkgZm9yIHNyYW5rIHByb2plY3QgMjAyNg=="
KAKAO_CLIENT_ID="fa7a1e91caf75c2749b220e5b0acbb24"
KAKAO_CLIENT_SECRET="issGurdEHHCwkD3B82BozxQyNfcFkUf7"
KAKAO_REDIRECT_URI="http://localhost:3000/auth/callback"
REDIS_HOST="localhost"
REDIS_PORT="6379"
REDIS_PASSWORD=""
RABBITMQ_HOST="localhost"
RABBITMQ_PORT="5672"
RABBITMQ_USERNAME="guest"
RABBITMQ_PASSWORD="guest"
OPENAI_API_KEY="S14P22E204-366e05ed-6220-4bf0-9628-a91348515133"
OPENAI_BASE_URL="https://gms.ssafy.io/gmsapi/api.openai.com/v1"
SERVER_URL="http://localhost:8080"
DEV_BACKDOOR_TOKEN="dev-test-token-1234"
DEV_BACKDOOR_USER_ID="1"
set +a

./gradlew bootRun --no-daemon
