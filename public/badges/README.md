# public/badges — third-party credentials

Credential marks belong to the issuing organization. They ship **unmodified** in color and
geometry (013 §Design): no recolor, no duotone, no palette adaptation. Since 017 the badge is always full brightness — no filter, no opacity, no hover bloom. Sparkles
are decorative sibling elements around it (never an effect on the image) and are hidden under
`prefers-reduced-motion: reduce`.

## nebius-serverless-ai-champion

Awesome Serverless Award · Serverless AI Champion credential (Nebius Academy), earned in the
2026 Nebius Serverless AI Challenge. Rendered by `components/hackathons/AwardRow.tsx` at 88px.

| file | what |
| --- | --- |
| `nebius-serverless-ai-champion-source.png` | the 906px master as issued (never served) |
| `nebius-serverless-ai-champion.png` | 176px @2x fallback |
| `nebius-serverless-ai-champion.webp` | 176px @2x, the preferred `<source>` |

Regenerate from the master (no build-time dependency — this is a one-off, committed output):

```sh
cd public/badges
ffmpeg -y -i nebius-serverless-ai-champion-source.png -vf "scale=176:176:flags=lanczos" \
  -compression_level 100 nebius-serverless-ai-champion.png
ffmpeg -y -i nebius-serverless-ai-champion-source.png -vf "scale=176:176:flags=lanczos" \
  -c:v libwebp -quality 90 -compression_level 6 -preset picture nebius-serverless-ai-champion.webp
```

`test/award.test.tsx` gates both outputs: they must exist and stay under 40 KB.
