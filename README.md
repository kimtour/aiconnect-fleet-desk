# Fleet Desk for AI Connect

Use Node 24.12 or newer. Run `node server.mjs` here and open http://127.0.0.1:8787 in a browser. The local dashboard requires no packages, account or network beyond loopback.

## Demo
Select LT-01. Snapshot S01 shows 92% CPU and 12% free disk. Select LT-02 for a healthy comparison. Show alerts returns three of six laptops. Expand the MCP response to check the source. A single snapshot cannot establish trends.

## Architecture
The dashboard calls tools/list and tools/call on a stateless JSON HTTP MCP endpoint at /api/mcp. The optional TensorPass web component uses the same endpoint. The Node server computes alerts from six synthetic records in memory. fleet_alerts returns flagged devices and device_snapshot accepts one known ID. Both tools are read only. The server binds to loopback and rejects foreign origins. This local example has no authentication or production hosting configuration.

## Optional live chat
With an approved AI Wallet setup and a public TensorPass site key, set TENSORPASS_SITE_KEY in the environment and restart Node. Use only the public tpk_ site key because the page exposes it. Choose Load AI Connect to fetch the SDK from jsDelivr. Your chosen provider can receive the question and tool results. Use synthetic data only.

Ask “Which laptop has two alerts? Cite its snapshot ID and both percentages.” Compare the answer against S01 above. See [TensorPass setup](https://github.com/tensorpass/aiconnect#the-site-key).

## Verification
Run `node --test test.mjs` and `TENSORPASS_SITE_KEY=tpk_mock node --test test.mjs` in a POSIX shell. Tests use real HTTP and a simulated DOM. The mock key checks component configuration only. Browser rendering, SDK download and live provider answers require separate verification.
