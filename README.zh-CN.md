# 七个可以动手试的例子

[打开演示合集](https://sensmon3.github.io/demos/?lang=zh) · [English](README.md)

浏览器里就能试，不需要 API 密钥。工单台可以直接改，其他页面使用示例数据或录制记录。

## 跟一张工单走一遍

- [Triage Desk](https://sensmon3.github.io/triage-desk/?lang=zh)　对照客户原话，调整 #1048 的优先级。
- [Source Window](https://sensmon3.github.io/source-window/?lang=zh)　文件还在，退款期限变了。检查旧引用。
- [Redis inference queue](https://sensmon3.github.io/redis-inference-queue/?lang=zh)　在工作进程退出后接手它的任务。
- [Model Ferry](https://sensmon3.github.io/model-ferry/?lang=zh)　比较首字超时和输出中途断线。

[这四个服务在本机一起跑过一次](https://github.com/SenSMon3/model-ferry/blob/main/docs/refund-case.zh-CN.md)。上面是各自独立的演示。

## 改一个条件，再看结果

- [Signal Yard](https://sensmon3.github.io/signal-yard/?lang=zh&run=redirect)　改问分享链接，追踪原先查文件的回答。
- [Tool Receipts](https://sensmon3.github.io/tool-receipts/?lang=zh)　换一种恢复方式，数一数多打了几张面单。
- [Batch Lane](https://sensmon3.github.io/batch-lane/?lang=zh)　让请求分波到达，比较调用次数和延迟。

[![七个交互演示](preview.zh-CN.png)](https://sensmon3.github.io/demos/?lang=zh)

## 本地预览

```sh
python -m http.server 8000 --directory docs
```

打开 [localhost:8000](http://localhost:8000/?lang=zh)。动图随页面一起加载，点卡片会进入对应项目的在线演示。
