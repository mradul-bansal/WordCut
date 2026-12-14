#!/usr/bin/env bash
# Stage an explicit allowlist. Run after build:tools and build:python.
set -euo pipefail
cd "$(dirname "$0")/.."
out=build/distribution
if [[ -e "$out" || -L "$out" ]]; then
  echo "$out already exists. Keep the previous distribution in a separate directory." >&2
  exit 1
fi
version="$(node -p 'require("./package.json").version')"
if [[ "$version" != "$(node -p 'require("./build/wordcut/package.json").version')" ]]; then
  echo 'Rebuild the toolkit for the current version.' >&2
  exit 1
fi
wheel="wordcut_studio-$version-py3-none-any.whl"
tarball="zzgtylor-wordcut-$version.tgz"
for input in "build/release/$wheel" schemas/job-v1.schema.json schemas/edl-v5.schema.json examples/two-takes.json; do
  if [[ ! -f "$input" || ! -s "$input" ]]; then
    echo "Missing release input $input" >&2
    exit 1
  fi
done
cmp schemas/job-v1.schema.json build/wordcut/job-v1.schema.json
cmp schemas/edl-v5.schema.json build/wordcut/edl-v5.schema.json
stage="$(mktemp -d build/wordcut-release.XXXXXX)"
trap 'rm -rf -- "$stage"' EXIT
npm pack ./build/wordcut --silent --ignore-scripts --pack-destination "$stage"
cp "build/release/$wheel" schemas/job-v1.schema.json schemas/edl-v5.schema.json examples/two-takes.json "$stage/"
"${PYTHON:-python3}" scripts/verify-release.py "$version" "$stage/$wheel" "$stage/$tarball"
(
  cd "$stage"
  shasum -a 256 "$tarball" "$wheel" job-v1.schema.json edl-v5.schema.json two-takes.json > SHA256SUMS
  shasum -a 256 -c SHA256SUMS
)
mkdir "$out"
mv "$stage"/* "$out/"
echo "Ready for review in $out"
