# Seven interactive demos

[Open the gallery](https://sensmon3.github.io/demos/) · [简体中文](README.zh-CN.md)

Try these in a browser without an API key. The inbox is editable. Other demos use sample data or recorded runs.

## Follow a support ticket

- [Triage Desk](https://sensmon3.github.io/triage-desk/) — Check the customer's message before changing the priority of ticket #1048.
- [Source Window](https://sensmon3.github.io/source-window/) — Recheck an old quote after the refund policy changes.
- [Redis inference queue](https://sensmon3.github.io/redis-inference-queue/) — Pick up a job after the worker exits.
- [Model Ferry](https://sensmon3.github.io/model-ferry/) — Compare a first-token timeout with a broken stream.

I also [ran these four services together locally](https://github.com/SenSMon3/model-ferry/blob/main/docs/refund-case.md). The browser demos above are independent.

## Change one thing and watch what happens

- [Signal Yard](https://sensmon3.github.io/signal-yard/?run=redirect) — Correct a question while a worker is answering it.
- [Tool Receipts](https://sensmon3.github.io/tool-receipts/) — Restart a worker and count the shipping labels.
- [Batch Lane](https://sensmon3.github.io/batch-lane/) — Switch to staggered arrivals and compare call count with latency.

[![All seven demos in the gallery](docs/preview.png)](https://sensmon3.github.io/demos/)

## Run the gallery locally

```sh
python -m http.server 8000 --directory docs
```

Open [localhost:8000](http://localhost:8000/). The gallery serves its own SVGs and links to each project's live demo. No build step.
