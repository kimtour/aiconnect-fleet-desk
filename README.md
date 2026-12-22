# Fleet Desk for AI Connect

Use Node 24.12 or newer. Run `node server.mjs` here and open http://127.0.0.1:8787 in a browser. The local dashboard requires no packages, account or network beyond loopback.

## Demo
Select LT-01. Snapshot S01 shows 92% CPU and 12% free disk. Select LT-02 for a healthy comparison. Show alerts returns three of six laptops. Expand the MCP response to check the source. A single snapshot cannot establish trends.

## Architecture
The dashboard calls tools/list and tools/call on a stateless JSON HTTP MCP endpoint at /api/mcp. The optional TensorPass web component uses the same endpoint. The Node server computes alerts from six synthetic records in memory. fleet_alerts returns flagged devices and device_snapshot accepts one known ID. Both tools are read only. The server binds to loopback and rejects foreign origins. This local example has no authentication or production hosting configuration.

## Optional live chat
With an approved AI Wallet setup and a public TensorPass site key, set TENSORPASS_SITE_KEY in the environment and restart Node. Use only the public tpk_ site key because the page exposes it. Choose Load AI Connect to fetch the SDK from jsDelivr. Your chosen provider can receive the question and tool results. Use synthetic data only.

Ask “Which laptop has two alerts? Cite its snapshot ID and both percentages.” Compare the answer against S01 above. See [TensorPass setup](https://github.com/tensorpass/aiconnect#the-site-key).

## Live test results

On 22 December 2026, both read-only MCP tools passed an end-to-end test in Microsoft Edge with TensorPass AI Connect, AI Wallet and OpenAI GPT-5.4. The chat showed each tool call as complete. Both answers matched the synthetic readings in Fleet Desk.

| Question | MCP tool | Verified answer |
| --- | --- | --- |
| Which laptop has two alerts? Cite the snapshot ID, CPU and free disk percentages. | `fleet_alerts` | LT-01, snapshot S01, 92% CPU and 12% free disk. Both alerts were active. |
| Use device_snapshot for LT-02. Report snapshot ID, CPU, free disk and any alerts. | `device_snapshot` | LT-02, snapshot S02, 34% CPU and 63% free disk. The laptop had no alerts. |

To repeat the test, select GPT-5.4 for the local site in AI Wallet, open the chat and ask both questions. Check the completed tool names in the chat and compare each answer with **View MCP response** on the dashboard.

## Automated tests

All eight tests passed in both configurations. Run these commands in a POSIX shell.

```sh
node --test test.mjs
TENSORPASS_SITE_KEY=tpk_mock node --test test.mjs
```

The automated tests use real HTTP and a simulated DOM. The mock key checks component configuration. The live test above separately verifies browser interaction and provider answers.
