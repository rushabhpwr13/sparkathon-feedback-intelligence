#!/bin/bash
# Deploy the SPA deep-link fix to CloudFront.
#
# Creates (or updates) a CloudFront Function that rewrites extension-less
# routes to /index.html, publishes it, and attaches it to the distribution's
# DEFAULT cache behavior (the S3 origin) on the viewer-request event.
#
# The /sparkathon/* behavior (EC2 API origin) is left untouched.
#
# Prereqs:
#   - Valid AWS creds in the named profile (e.g. aws-azure-login --profile sparkathon).
#   - jq installed.
set -euo pipefail

AWS_PROFILE="${AWS_PROFILE:-sparkathon}"
AWS_REGION="${AWS_REGION:-us-east-1}"
DISTRIBUTION_ID="${DISTRIBUTION_ID:-E14617QRBKPUBQ}"
FUNCTION_NAME="${FUNCTION_NAME:-spa-router}"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
FUNCTION_FILE="$SCRIPT_DIR/cloudfront-spa-rewrite.js"
AWS=(aws --profile "$AWS_PROFILE" --region "$AWS_REGION")
TMP_CFG="$(mktemp)"
trap 'rm -f "$TMP_CFG"' EXIT

echo ">> Verifying credentials..."
"${AWS[@]}" sts get-caller-identity --query Arn --output text

[ -f "$FUNCTION_FILE" ] || { echo "Function file not found: $FUNCTION_FILE"; exit 1; }

# --- 1. Create or update the function code ---------------------------------
if "${AWS[@]}" cloudfront describe-function --name "$FUNCTION_NAME" >/dev/null 2>&1; then
  echo ">> Function '$FUNCTION_NAME' exists; updating code..."
  FN_ETAG=$("${AWS[@]}" cloudfront describe-function --name "$FUNCTION_NAME" --query 'ETag' --output text)
  "${AWS[@]}" cloudfront update-function \
    --name "$FUNCTION_NAME" \
    --if-match "$FN_ETAG" \
    --function-config "Comment=SPA deep-link rewrite to index.html,Runtime=cloudfront-js-2.0" \
    --function-code "fileb://$FUNCTION_FILE" >/dev/null
else
  echo ">> Creating function '$FUNCTION_NAME'..."
  "${AWS[@]}" cloudfront create-function \
    --name "$FUNCTION_NAME" \
    --function-config "Comment=SPA deep-link rewrite to index.html,Runtime=cloudfront-js-2.0" \
    --function-code "fileb://$FUNCTION_FILE" >/dev/null
fi

# --- 2. Publish the function (DEVELOPMENT -> LIVE) -------------------------
echo ">> Publishing function..."
FN_ETAG=$("${AWS[@]}" cloudfront describe-function --name "$FUNCTION_NAME" --query 'ETag' --output text)
"${AWS[@]}" cloudfront publish-function --name "$FUNCTION_NAME" --if-match "$FN_ETAG" >/dev/null
FN_ARN=$("${AWS[@]}" cloudfront describe-function --name "$FUNCTION_NAME" \
  --query 'FunctionSummary.FunctionMetadata.FunctionARN' --output text)
echo "   FunctionARN: $FN_ARN"

# --- 3. Attach to the DEFAULT cache behavior (viewer-request) --------------
echo ">> Fetching distribution config ($DISTRIBUTION_ID)..."
CFG_JSON=$("${AWS[@]}" cloudfront get-distribution-config --id "$DISTRIBUTION_ID")
DIST_ETAG=$(echo "$CFG_JSON" | jq -r '.ETag')

echo "$CFG_JSON" | jq --arg arn "$FN_ARN" '
  .DistributionConfig
  | .DefaultCacheBehavior.FunctionAssociations = {
      "Quantity": 1,
      "Items": [ { "FunctionARN": $arn, "EventType": "viewer-request" } ]
    }
' > "$TMP_CFG"

echo ">> Updating distribution (attaching function to default behavior)..."
"${AWS[@]}" cloudfront update-distribution \
  --id "$DISTRIBUTION_ID" \
  --distribution-config "file://$TMP_CFG" \
  --if-match "$DIST_ETAG" \
  --query 'Distribution.Status' --output text

echo ""
echo "Done. CloudFront is deploying the change (takes a few minutes)."
echo "Once deployed, direct routes resolve, e.g.:"
echo "  https://d3lqblen33vqcl.cloudfront.net/overview"
echo "  https://d3lqblen33vqcl.cloudfront.net/dashboard"
