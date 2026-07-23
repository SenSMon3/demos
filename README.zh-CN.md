# 七个交互演示

[打开中文版](https://sensmon3.github.io/demos/?lang=zh) · [English](README.md)

[Signal Yard](https://github.com/SenSMon3/signal-yard/blob/main/README.zh-CN.md) 里同时跑着两个任务。试试中途改口，或让一个进程停下来，看看谁来接手。

点卡片看演示，点「源码」看实现。七个演示都在浏览器里运行，不用填 API 密钥。

[![七个交互演示](preview.zh-CN.png)](https://sensmon3.github.io/demos/?lang=zh)

## 本地预览

```sh
python -m http.server 8000 --directory docs
```

打开 [localhost:8000](http://localhost:8000/?lang=zh)。动图随页面一起加载，点卡片会进入对应项目的在线演示。
