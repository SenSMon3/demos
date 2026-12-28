# [项目演示](https://sensmon3.github.io/demos/?lang=zh)

[English](README.md) · [连续播放](https://sensmon3.github.io/demos/?lang=zh&watch=signal-yard) · [Vendure 实录 · 36 秒](https://sensmon3.github.io/demos/?lang=zh&film=shop)

| 源码 | 演示 |
| --- | --- |
| [Signal Yard](https://github.com/SenSMon3/signal-yard) | [任务重试](https://sensmon3.github.io/signal-yard/shift/?lang=zh) · [技能选择](https://sensmon3.github.io/signal-yard/shift/?lang=zh&view=skills) |
| [Model Ferry](https://github.com/SenSMon3/model-ferry) | [流式请求的故障切换](https://sensmon3.github.io/model-ferry/?lang=zh) |
| [Triage Desk](https://github.com/SenSMon3/triage-desk) | [店铺退货](https://sensmon3.github.io/triage-desk/returns/?lang=zh&view=shop) · [手工登记](https://sensmon3.github.io/triage-desk/returns/?lang=zh) · [客服对话](https://sensmon3.github.io/triage-desk/?lang=zh) · [工单审核](https://sensmon3.github.io/triage-desk/inbox.html?lang=zh) |
| [Tool Receipts](https://github.com/SenSMon3/tool-receipts) | [进程中断后的工具调用](https://sensmon3.github.io/tool-receipts/?lang=zh) |
| [Source Window](https://github.com/SenSMon3/source-window) | [文档修改后的引文核对](https://sensmon3.github.io/source-window/?lang=zh) |
| [Redis 推理队列](https://github.com/SenSMon3/redis-inference-queue) | [任务接管](https://sensmon3.github.io/redis-inference-queue/?lang=zh) |
| [Batch Lane](https://github.com/SenSMon3/batch-lane) | [批处理调度](https://sensmon3.github.io/batch-lane/?lang=zh&view=race) |

在[店铺演示](https://sensmon3.github.io/triage-desk/returns/?view=shop&lang=zh)里退一次帆布包。等包裹到仓，试试退款时丢了回执，怎么查这 84 美元到底退没退。网页用的是示例订单，刷新就能重来。

[36 秒实录](https://sensmon3.github.io/demos/?film=shop&lang=zh)里，买家和客服用两个浏览器窗口连着同一家[本机 Vendure 测试店](https://github.com/SenSMon3/triage-desk/blob/main/deploy/README.zh-CN.md#用-vendure-试一笔退款)。退件物流和支付卡都是模拟的。如果店铺在别处退款，也可以[手工登记流水](https://sensmon3.github.io/demos/?lang=zh&film=returns)。

[退款处理](https://sensmon3.github.io/demos/refund/?lang=zh)和[退货面单](https://sensmon3.github.io/signal-yard/dispatch/?lang=zh)展示了多个项目怎么配合，使用的是预先记录的运行数据。

## 本地预览

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory docs
```

打开[本机页面](http://127.0.0.1:8000/?lang=zh)。各项目的演示链接会打开对应的 GitHub Pages 页面。

## 测试

运行 `node --test tests/refund.test.mjs` 检查退款流程。浏览器测试需要 Node.js 24 和 Chrome。

```sh
cd tests
npm ci --ignore-scripts
npm test
```
