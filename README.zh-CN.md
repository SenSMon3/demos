# 六个交互演示

[打开中文版](https://sensmon3.github.io/demos/?lang=zh) · [English](README.md)

模型迟迟不回，什么时候该换供应商？进程突然退出，谁来接手？打印请求重试一次，会多出一张面单吗？

点卡片看演示，点「源码」看实现。六个演示都在浏览器里运行，不用填 API 密钥。

[![六个演示和各自的技术栈](preview.zh-CN.png)](https://sensmon3.github.io/demos/?lang=zh)

## 本地预览

```sh
python -m http.server 8000 --directory docs
```

打开 [localhost:8000](http://localhost:8000/?lang=zh)。动图随页面一起加载，点卡片会进入对应项目的在线演示。
