# [Project demos](https://sensmon3.github.io/demos/?lang=en)

[简体中文](README.zh-CN.md) · [All seven projects in 49 seconds](https://sensmon3.github.io/demos/?lang=en&watch=signal-yard)

## [Signal Yard on the night shift](https://sensmon3.github.io/signal-yard/shift/?lang=en)

Two requests share one worker. The gateway tells A17 to wait eight seconds. B04 gets an answer in the meantime.

Try a [12-second deadline](https://sensmon3.github.io/demos/?lang=en&budget=12), then [cut it to eight](https://sensmon3.github.io/demos/?lang=en&budget=8). Watch the signal above the bridge. Does A17 get a second try?

[![Signal Yard with the retry window set to 12 seconds. B04 has crossed the bridge while A17 waits.](docs/preview.png)](https://sensmon3.github.io/demos/?lang=en&budget=12)

[Try the skill test](https://sensmon3.github.io/signal-yard/shift/?lang=en&view=skills&sample=enPwd). Neither skill can reset a password. Swap their order and see which one the model picks.

The [gateway traces](https://github.com/SenSMon3/signal-yard/blob/main/docs/gateway.md) and [72 skill selections](https://github.com/SenSMon3/signal-yard/blob/main/docs/skill-eval.md) were recorded locally. You can replay them here without a key.

## Two customer support cases

- **[Did the label print?](https://sensmon3.github.io/signal-yard/dispatch/?lang=en&step=lost)** The printer went quiet. Retry with the same job ID, or [try a 21-day-old order](https://sensmon3.github.io/signal-yard/dispatch/?lang=en&age=21&policy=during&step=check) to see why some jobs never reach the printer.
- **[When will my refund arrive?](https://sensmon3.github.io/demos/refund/?lang=en)** The draft says ten business days. Change the handbook to three, then try quoting it word for word or letting the model rephrase it.

## Pick a project

| Open a demo | What to try |
| --- | --- |
| [Signal Yard](https://sensmon3.github.io/signal-yard/?lang=en&run=deadline&hours=6) | Give a 24-hour link a file that expires in six hours. Try adding a conflicting rule. |
| [Model Ferry](https://sensmon3.github.io/model-ferry/) | Compare a timeout before the first word with a disconnect halfway through a reply. |
| [Triage Desk](https://sensmon3.github.io/triage-desk/?lang=en&followup=late) | A refund is two days late. Ask Pip to hand the case to a person and open the ticket. |
| [Tool Receipts](https://sensmon3.github.io/tool-receipts/) | Count the shipping labels after a retry with and without deduplication. |
| [Source Window](https://sensmon3.github.io/source-window/) | Check a citation after the refund policy changes on the same line. |
| [Redis inference queue](https://sensmon3.github.io/redis-inference-queue/) | See which worker can save a result after a handoff. |
| [Batch Lane](https://sensmon3.github.io/batch-lane/?view=race) | Race three batching policies. Switch to waves and see what an 8 ms wait costs. |

## Run notes

[Six projects process two orders](https://github.com/SenSMon3/signal-yard/blob/main/docs/dispatch.md). Drop a receipt, change the return window or reject a print job. A separate [local model run](https://github.com/SenSMon3/signal-yard/blob/main/docs/intent-eval.md) shows how the model handled a buyer who changed their mind.

The [six recorded cases](https://github.com/SenSMon3/model-ferry/blob/main/docs/refund-lab.md) come from Triage Desk, Source Window, the Redis queue and Model Ferry running together with a scripted model. The [original experiment](https://github.com/SenSMon3/model-ferry/blob/main/docs/refund-case.md) used a local model.

The [Batch Lane benchmark](https://github.com/SenSMon3/batch-lane/blob/main/docs/experiment.md) has the CPU timings for both arrival patterns in the demo.

## Local preview

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory docs
```

Open [the gallery](http://127.0.0.1:8000/) or [the refund demo](http://127.0.0.1:8000/refund/?case=both). The gallery serves the animations from `docs/`. Project links open the published sites.

The animations show event order. For measured timings, use the run notes above.

## Tests

Run `node --test tests/refund.test.mjs` to check the six recorded outcomes. To rerun the four services, follow the [recording guide](https://github.com/SenSMon3/model-ferry/blob/main/docs/refund-lab.md).

With Node.js 24 and Chrome installed, you can also run the browser tests. They serve local files to Chrome and exercise both languages, the two retry windows and the tour. Set `CHROME_PATH` if Chrome is installed in a custom location.

```sh
cd tests
npm ci --ignore-scripts
npm test
```
