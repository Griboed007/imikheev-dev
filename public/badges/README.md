# public/badges — third-party credentials

Credential marks belong to the issuing organization. They ship **unmodified** in color and
geometry (013 §Design): no recolor, no duotone, no palette adaptation. The only presentation
liberty is a CSS filter at idle (`saturate(.35) opacity(.75)`), which clears completely on
hover / keyboard focus — and under `prefers-reduced-motion: reduce` it never applies at all.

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
