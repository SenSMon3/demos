# [Project demos](https://sensmon3.github.io/demos/?lang=en)

[简体中文](README.zh-CN.md) · [Guided tour](https://sensmon3.github.io/demos/?lang=en&watch=signal-yard) · [Watch a return · 33s](https://sensmon3.github.io/demos/?lang=en&film=returns)

| Project | Demo |
| --- | --- |
| [Signal Yard](https://github.com/SenSMon3/signal-yard) | [Worker retries](https://sensmon3.github.io/signal-yard/shift/?lang=en) · [Skill selection](https://sensmon3.github.io/signal-yard/shift/?lang=en&view=skills) |
| [Model Ferry](https://github.com/SenSMon3/model-ferry) | [Streaming failover](https://sensmon3.github.io/model-ferry/) |
| [Triage Desk](https://github.com/SenSMon3/triage-desk) | [Customer returns](https://sensmon3.github.io/triage-desk/returns/?lang=en) · [Support chat](https://sensmon3.github.io/triage-desk/) · [Ticket review](https://sensmon3.github.io/triage-desk/inbox.html) |
| [Tool Receipts](https://github.com/SenSMon3/tool-receipts) | [Recovering a tool call after a crash](https://sensmon3.github.io/tool-receipts/) |
| [Source Window](https://github.com/SenSMon3/source-window) | [Checking citations after an edit](https://sensmon3.github.io/source-window/) |
| [Redis inference queue](https://github.com/SenSMon3/redis-inference-queue) | [Worker recovery](https://sensmon3.github.io/redis-inference-queue/) |
| [Batch Lane](https://github.com/SenSMon3/batch-lane) | [Batch scheduling](https://sensmon3.github.io/batch-lane/?view=race) |

In [customer returns](https://sensmon3.github.io/triage-desk/returns/?lang=en), switch between the buyer and the store. The browser keeps sample orders in memory. The recording shows two browsers connected to the installed service with a test order. To keep orders and run the Signal Yard worker, [install Triage Desk](https://github.com/SenSMon3/triage-desk#run-your-own-desk).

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
