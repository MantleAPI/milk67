# 67 跨年保卫战

**[进入七洲联机战场](https://milk67-world-2027.honedfennel64.chatgpt.site/)**　·　北京时间 2027 年 1 月 1 日 00:00 统一结算

![七洲战区预览](./preview.jpg)

先选洲，领卡包，给 67 餐厅招工，派奶狗去打西格玛奶娃。七个战区共用一个跨年任务。所有金币都是游戏内虚拟资源，不涉及充值。

- 普通包每 3 分钟 10 张卡和 12 金币，高级包每 10 分钟自选 1 张。冷却从实际领取时算。
- 生产卡进店工作，建造卡让餐厅扩建。部队每 10 秒消耗一次奶屎，缺粮时先吃库存。剩余战力看地图底部。
- 消耗效果卡换金币，去商店抽奖、换指定卡，也能充公。资金池每满 670 金触发一次空袭，余款保留。
- 个人手牌由当前浏览器的 Cookie 关联。换洲保留手牌和金币，已部署的角色留在原战区。清掉 Cookie 无法找回原进度。
- 右上角可静音，问号里可以切换高清和原版。推荐手机横屏或桌面浏览器。

## 本机运行

使用 Node.js 24 或更新版本。游戏运行不需要 npm 依赖。Windows 解压后可双击 `start-local.cmd`，保持命令窗口打开。也可以在项目根目录运行

```sh
node test.mjs
node server.mjs
```

访问 http://127.0.0.1:6767/ 。可用两个独立浏览器环境加入同一洲。本地 SQLite 存档默认在 `milk67.db`，支持环境变量 `GAME_DB` 和 `PORT`。本机运行会开一局独立战场，无法读写公共战局。

## 部署

静态页和 API 要放在同一个站点。公开版使用 Cloudflare Worker 与 D1。自建时可把 Node 服务挂在 HTTPS 反向代理后，或用自有 Worker 绑定 D1 的 `DB`，在发布前应用 `drizzle` 里的建表语句，静态资源目录选 `public`。单独托管静态文件无法实现共享战局。

- `public/boot.mjs` 界面、卡包、手牌、商店和服务器同步。
- `public/art.mjs` 战区轮廓、部队移动、餐厅和环境特效。
- `public/rules.mjs` 资源、卡牌与时间结算规则。
- `worker/game.mjs` 统一 API，使用匿名随机 Cookie、版本检查和原子提交。无账号模式无法防止同一人清除 Cookie 后重新加入。
- `tools` 地图预处理。游戏只载入大洲轮廓，标记位置是玩法示意。地图来自[文派数聚世界 GeoJSON](https://docs.cocobook.com/books/wenpai-data/page/world-geojson)（上游 [geo-countries](https://github.com/datasets/geo-countries)）。角色和语音片段基于玩家提供的图片与音频，高清图为参考原图生成的版本，素材说明见 [ART.md](./ART.md)。
