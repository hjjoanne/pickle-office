#!/usr/bin/env bash
# 합동 비서실 — GitHub Pages 배포 스크립트
# 사용법:  ./deploy.sh                 (기본: hjjoanne/pickle-office)
#          ./deploy.sh <아이디>/<저장소>
#
# 미리 준비할 것:
#   1) GitHub에 저장소를 하나 만들어 둔다 (예: pickle-office, Public)
#   2) 피클 앱에서 그 저장소를 허용한다 (All repositories 또는 해당 저장소)
#      https://github.com/apps/pickle/installations/new
set -euo pipefail

REPO="${1:-hjjoanne/pickle-office}"
BRANCH="main"
ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT"

echo "▶ 저장소: $REPO"

if [ ! -d .git ]; then
  git init -q
fi

touch .nojekyll
git add -A
if ! git diff --cached --quiet; then
  git -c user.name="${GIT_AUTHOR_NAME:-hjjoanne}" \
      -c user.email="${GIT_AUTHOR_EMAIL:-hjjoanne@users.noreply.github.com}" \
      commit -q -m "효정 비서실 본부: 오피스 지도 · 6개 파트 · 자동 가동 스케줄"
  echo "▶ 커밋 완료"
else
  echo "▶ 바뀐 내용 없음"
fi

git branch -M "$BRANCH" 2>/dev/null || true
git remote remove origin 2>/dev/null || true
git remote add origin "https://github.com/$REPO.git"

echo "▶ 푸시"
git push -u origin "$BRANCH"

echo "▶ GitHub Pages 켜기 시도 (연동 앱에 Pages 권한이 없으면 저장소 Settings → Pages 에서 직접 켜 주세요)"
gh api -X POST "repos/$REPO/pages" \
  -f "source[branch]=$BRANCH" -f "source[path]=/" >/dev/null 2>&1 \
  || gh api -X PUT "repos/$REPO/pages" \
       -f "source[branch]=$BRANCH" -f "source[path]=/" >/dev/null 2>&1 \
  || echo "  (Pages 설정은 저장소 Settings → Pages 에서 직접 눌러도 됩니다)"

OWNER="${REPO%%/*}"
NAME="${REPO##*/}"
echo "✅ 주소: https://${OWNER,,}.github.io/${NAME}/"
echo "   (처음엔 1~2분 걸릴 수 있어요)"
