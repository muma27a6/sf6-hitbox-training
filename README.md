# 街霸 6 搓招练习工具

基于 [mengxinssfd/ftg-training](https://github.com/mengxinssfd/ftg-training) 改造：保留原版 HitBox 模拟器交互，支持 **29 名官方角色** 切换，招式名称与指令对齐街霸 6 官方简体中文。

## 角色列表

隆、卢克、杰米、春丽、古烈、金柏莉、韩蛛俐、肯、布兰卡、达尔西姆、本田、迪·杰、曼侬、玛丽莎、JP、桑吉尔夫、莉莉、嘉米、拉希德、阿鬼、爱德、豪鬼、维加、特瑞、不知火舞、艾琳娜、沙加特、深红毒蛇、阿里克斯

右上角「角色」下拉框可搜索切换；左侧搓招表与中间匹配结果会随之更新。必杀技按 **轻 / 中 / 重 / OD** 分别判定。

## 启动

```bash
pnpm install
pnpm start
```

浏览器打开 http://localhost:8080

## 同步招式数据

从 [SF6ComList](https://github.com/kirin0198/SF6ComList) 拉取指令，并合并官方中文名：

```bash
node scripts/download-command-lists.mjs
```

## 操作说明

- 支持 Xbox 手柄、键盘、触摸屏模拟 HitBox
- 右上角可进入手柄 / 键盘 / 其它设置
- 「只显示输入历史」适合 OBS 直播素材

键盘默认方向键或 WASD + UIOJKL（拳脚），具体以「键盘设置」为准。
