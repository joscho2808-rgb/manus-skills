# OpenMotion skills (vendored)

Source: https://github.com/nexu-io/openmotion (Apache-2.0), commit 05a2873, `skills/`.

Install into Claude Code:

```sh
npx --yes skills@1.9.0 add nexu-io/openmotion --skill '*' --global --agent claude-code --copy --yes
claude mcp add --transport http --scope user openmotion 'https://app.open-design.ai/mcp'
claude mcp login openmotion   # OAuth in your browser
```

The skills are instructions only; the real work happens in the OpenMotion Cloud MCP,
which needs an OpenDesign account (OAuth).
