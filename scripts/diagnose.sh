#!/usr/bin/env bash
set -u
BASE=${BASE:-http://localhost:3000}
for u in / /subjects/cs301 /subjects/cs302 /subjects/cs303 /subjects/cs304 /subjects/cs412 /subjects/it312 \
  /subjects/cs303/lessons/6 /exams /exams/cs301 /read/cs301 /settings \
  /pdfs/cs301.pdf /pdfs/cs302.pdf /pdfs/cs303.pdf /pdfs/cs304.pdf /pdfs/cs412.pdf /pdfs/it312.pdf; do
  printf '%-34s %s %s bytes\n' "$u" "$(curl -s -o /dev/null -w '%{http_code}' "$BASE$u")" "$(curl -s "$BASE$u" | wc -c)"
done
