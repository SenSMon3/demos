# [Project demos](https://sensmon3.github.io/demos/?lang=en)

[简体中文](README.zh-CN.md) · [Guided tour](https://sensmon3.github.io/demos/?lang=en&watch=signal-yard) · [Vendure recording · 36s](https://sensmon3.github.io/demos/?lang=en&film=shop)

| Project | Demo |
| --- | --- |
| [Signal Yard](https://github.com/SenSMon3/signal-yard) | [Worker retries](https://sensmon3.github.io/signal-yard/shift/?lang=en) · [Skill selection](https://sensmon3.github.io/signal-yard/shift/?lang=en&view=skills) |
| [Model Ferry](https://github.com/SenSMon3/model-ferry) | [Streaming failover](https://sensmon3.github.io/model-ferry/) |
| [Triage Desk](https://github.com/SenSMon3/triage-desk) | [Store returns](https://sensmon3.github.io/triage-desk/returns/?lang=en&view=shop) · [Manual receipts](https://sensmon3.github.io/triage-desk/returns/?lang=en) · [Support chat](https://sensmon3.github.io/triage-desk/) · [Ticket review](https://sensmon3.github.io/triage-desk/inbox.html) |
| [Tool Receipts](https://github.com/SenSMon3/tool-receipts) | [Recovering a tool call after a crash](https://sensmon3.github.io/tool-receipts/) |
| [Source Window](https://github.com/SenSMon3/source-window) | [Checking citations after an edit](https://sensmon3.github.io/source-window/) |
| [Redis inference queue](https://github.com/SenSMon3/redis-inference-queue) | [Worker recovery](https://sensmon3.github.io/redis-inference-queue/) |
| [Batch Lane](https://github.com/SenSMon3/batch-lane) | [Batch scheduling](https://sensmon3.github.io/batch-lane/?view=race) |

In [the store demo](https://sensmon3.github.io/triage-desk/returns/?view=shop&lang=en), return the $84 bag. Let the refund response time out. Check the original payment to see whether the shop actually issued a refund. Reloading clears the example.

The [36-second recording](https://sensmon3.github.io/demos/?film=shop&lang=en) shows two browser sessions connected to a [local Vendure sandbox](https://github.com/SenSMon3/triage-desk/blob/main/deploy/README.md#vendure-sandbox). The shop uses a test card and simulated return scans. Shops that refund elsewhere can [record the receipt by hand](https://sensmon3.github.io/demos/?lang=en&film=returns).

The [refund workflow](https://sensmon3.github.io/demos/refund/?lang=en) and [return labels](https://sensmon3.github.io/signal-yard/dispatch/?lang=en) combine several projects. Both use recorded data.

## Local preview

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory docs
```

Open [localhost:8000](http://127.0.0.1:8000/). Links to individual projects open their GitHub Pages sites.

## Tests

Run `node --test tests/refund.test.mjs` for the refund cases. The browser suite requires Node.js 24 and Chrome.

```sh
cd tests
npm ci --ignore-scripts
npm test
```
