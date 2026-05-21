# AI tools in motion

[Open the gallery](https://sensmon3.github.io/demos/) · [简体中文](README.zh-CN.md)

What happens if the first token never arrives, a worker dies, or an agent retries a print job?

Pick a card to run the demo. **Source** opens the project on GitHub. All six demos run in your browser without API keys.

[![All six demos and their tech stacks](docs/preview.png)](https://sensmon3.github.io/demos/)

## Run the gallery locally

```sh
python -m http.server 8000 --directory docs
```

Open [localhost:8000](http://localhost:8000/). The gallery serves its own SVGs and links to each project's live demo. No build step.
