# [项目演示](https://sensmon3.github.io/demos/?lang=zh)

[English](README.md) · [49 秒看完七个项目](https://sensmon3.github.io/demos/?lang=zh&watch=signal-yard)

## [Signal Yard 的夜班调度](https://sensmon3.github.io/signal-yard/shift/?lang=zh)

只有一个 worker，手里两单。网关让 A17 等 8 秒。这段时间，B04 先拿到了答复。

先把[时限设成 12 秒](https://sensmon3.github.io/demos/?lang=zh&budget=12)，再[改成 8 秒](https://sensmon3.github.io/demos/?lang=zh&budget=8)。看桥上的信号灯，这次 A17 还有机会重试吗？

[![重试时限为 12 秒。A17 还在等，B04 已经过桥。](preview.zh-CN.png)](https://sensmon3.github.io/demos/?lang=zh&budget=12)

还可以试试[技能盲测](https://sensmon3.github.io/signal-yard/shift/?lang=zh&view=skills&sample=zhPwd)。两个技能都改不了密码。调换它们的顺序，看看模型会选哪个。

[网关请求记录](https://github.com/SenSMon3/signal-yard/blob/main/docs/gateway.zh-CN.md)和 [72 次技能选择](https://github.com/SenSMon3/signal-yard/blob/main/docs/skill-eval.zh-CN.md)都在本机跑过。网页直接回放，不用填密钥。

## 两个客服案例

- **[刚才那张面单打出来了吗？](https://sensmon3.github.io/signal-yard/dispatch/?lang=zh&step=lost)** 打印机没回话。用原单号再发一次，或者[换成签收 21 天的订单](https://sensmon3.github.io/signal-yard/dispatch/?lang=zh&age=21&policy=during&step=check)，看看哪一步会把它拦下来。
- **[退款什么时候到账？](https://sensmon3.github.io/demos/refund/?lang=zh)** 草稿里写着 10 个工作日。把手册改成 3 个工作日，再试试逐字引用和换个说法，看看哪封回信能送审。

## 单个项目

| 演示 | 可以试的操作 |
| --- | --- |
| [Signal Yard](https://sensmon3.github.io/signal-yard/?lang=zh&run=deadline&hours=6) | 链接能用 24 小时，但文件只剩 6 小时。再加一条冲突规则试试。 |
| [Model Ferry](https://sensmon3.github.io/model-ferry/?lang=zh) | 分别选首字超时和中途断线，看网关在哪种情况下会换服务。 |
| [Triage Desk](https://sensmon3.github.io/triage-desk/?lang=zh&followup=late) | 承诺 3 个工作日到账，第 5 天还没收到。让 Pip 转给人工，再打开交接单。 |
| [Tool Receipts](https://sensmon3.github.io/tool-receipts/?lang=zh) | 比较打印服务开启和关闭去重时的面单数。 |
| [Source Window](https://sensmon3.github.io/source-window/?lang=zh) | 退款期限改了，行号没变。重新核对之前保存的引用。 |
| [Redis 推理队列](https://sensmon3.github.io/redis-inference-queue/?lang=zh) | 任务转交后，看看哪个进程还能写入结果。 |
| [Batch Lane](https://sensmon3.github.io/batch-lane/?lang=zh&view=race) | 让三种组批策略跑一场。换成分波到达，看看多等 8 毫秒划不划算。 |

## 实验记录

[两笔订单跑过六个项目](https://github.com/SenSMon3/signal-yard/blob/main/docs/dispatch.zh-CN.md)。换条款、丢回执、拒绝打印，一共录了 18 条路径。另有[本机模型实测](https://github.com/SenSMon3/signal-yard/blob/main/docs/intent-eval.zh-CN.md)，里面有个买家说“算了”，模型没听出来。

[这六张工单](https://github.com/SenSMon3/model-ferry/blob/main/docs/refund-lab.zh-CN.md)跑过了工单台、引用检查、Redis 队列和模型网关。为了让两种措辞都能重复出现，模型按脚本回复。[最早的两次实验](https://github.com/SenSMon3/model-ferry/blob/main/docs/refund-case.zh-CN.md)用的是本地模型。

[Batch Lane 的 CPU 测试](https://github.com/SenSMon3/batch-lane/blob/main/docs/experiment.zh-CN.md)里有两种请求到达方式的具体设置和计时结果。

## 本地预览

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory docs
```

打开[合集](http://127.0.0.1:8000/?lang=zh)或[退款演示](http://127.0.0.1:8000/refund/?lang=zh&case=both)。合集里的动画从本地 `docs/` 加载，其他项目链接会跳到各自的线上演示。

动画只表示事件的先后顺序。要看实际耗时，可以查上面的实验记录。

## 测试

运行 `node --test tests/refund.test.mjs`，能检查六种退款结果和后续操作。要自己启动四个服务，可以照着[实验说明](https://github.com/SenSMon3/model-ferry/blob/main/docs/refund-lab.zh-CN.md)重跑。

装好 Node.js 24 和 Chrome 后，下面三条命令会连同浏览器测试一起跑。Chrome 直接读取本地文件，检查中英文切换、两种重试时限和快速浏览。Chrome 装在别处时，用 `CHROME_PATH` 指定可执行文件的位置。

```sh
cd tests
npm ci --ignore-scripts
npm test
```
