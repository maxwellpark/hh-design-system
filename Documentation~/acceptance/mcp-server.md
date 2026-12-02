# Acceptance: design system MCP server

Node 22. The server runs here; no MCP client (Claude Code, Codex or Cursor) was connected to it.

## Claims

| Claim | Evidence | Result | Status |
|---|---|---|---|
| `check.mjs` behaves exactly as before the parsing and maths moved into `Tools~/lib/design.mjs` | its full output and exit code, byte for byte, before and after, on this branch and on main's tree; `check.test.mjs` | identical; 123/123 passed | verified |
| The handshake: a supported `protocolVersion` is echoed, an unknown one gets the latest, with `capabilities.tools` and `serverInfo` | `server.test.mjs` | pass | verified |
| Notifications get no reply, `ping` returns `{}`, and string ids come back as sent | `server.test.mjs` | pass | verified |
| Five tools, each with an object `inputSchema` and `readOnlyHint` | `server.test.mjs` | pass | verified |
| `list_controls` (with each description's first sentence) and `get_control` read the reference; a name that isn't a control, a path included, is a tool error | `server.test.mjs` | pass | verified |
| `get_tokens` gives all three themes and filters by prefix; an unknown theme is a tool error naming the themes | `server.test.mjs` | pass | verified |
| `check_contrast` reproduces the check's figures (white on the button, 4.77) for tokens and literals, translucent colours over what they sit on, in any theme, and explains bad input | `server.test.mjs` | pass | verified |
| `check_uxml` reports unknown elements and attributes with their lines, using the same attribute lists as the check, and says so when a snippet has no `hh:` elements | `server.test.mjs` | pass | verified |
| Oversize input is refused; protocol faults are JSON-RPC errors (-32700, -32600, -32601, -32602) | `server.test.mjs` | pass | verified |
| An error outside a tool is answered with -32603 and logged to stderr rather than ending the server, and the server exits on its own once stdin closes and stdout drains, with no hard exit to cut off replies | `handleSafely` in `server.mjs`; a missing `package.json` on `initialize` reproduced by the review before the fix | | verified by reading |
| It reads only inside the package, never writes, spawns a process or opens the network | `server.mjs` and `design.mjs` import only `node:fs` reads, `node:path`, `node:readline` and `node:url`; no tool takes a path | | verified by reading |
| `verify.sh` runs the tests | `Tools~/verify.sh` | | verified by reading |
| Claude Code, Codex and Cursor connect with the README's settings and use the tools | | | unverified |

## Behaviour transcript

`node --test Tools~/mcp/server.test.mjs`, `node Tools~/check.mjs` (last line):

```
# tests 11 # pass 11 # fail 0
78 .meta files ok, 33 tokens match HHTheme, 234 contrast pairs checked across 3 theme(s), 21 controls referenced, 23 types in the component reference
```

A session, one request per line on stdin:

```
$ printf '%s\n' '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"check_contrast","arguments":{"foreground":"on-button","background":"button"}}}' | node Tools~/mcp/server.mjs
{"jsonrpc":"2.0","id":1,"result":{"content":[{"type":"text","text":"{ \"theme\": \"default\", \"foreground\": \"#F3F3FB\", \"background\": \"#754EE6\", \"ratio\": 4.77, \"min\": 4.5, \"passes\": true }"}],"isError":false}}
```

(The reply's text is pretty-printed JSON; shown on one line here.)

## Hands-on checklist (five minutes)

1. Register it in Claude Code with the README's `claude mcp add` line, and run `/mcp`: hh-design-system
   is connected with five tools.
2. Ask the agent for "a settings card with a music switch and a volume slider in UXML": it calls
   `get_control` and `check_uxml`, and the UXML it writes passes.
3. Do the same in Codex and Cursor with their README settings.

## Unverified

A live client connection in any of the three tools.
