# AI tools in motion

[Open the gallery](https://sensmon3.github.io/demos/) · [简体中文](README.zh-CN.md)

[Signal Yard](https://github.com/SenSMon3/signal-yard) follows two agent sessions through a late reply, a worker crash and a request for clarification.

Pick a card to run the demo. **Source** opens the project on GitHub. All seven demos run in your browser without API keys.

[![All seven demos in the gallery](docs/preview.png)](https://sensmon3.github.io/demos/)

## Run the gallery locally

```sh
python -m http.server 8000 --directory docs
```

Open [localhost:8000](http://localhost:8000/). The gallery serves its own SVGs and links to each project's live demo. No build step.
