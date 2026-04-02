# 🎮 扫雷 - Minesweeper Web Game

一个基于原生 HTML/CSS/JavaScript 开发的经典扫雷游戏。

## 特性

- 🎯 **三种难度**：初级(9×9)、中级(16×16)、高级(16×30)
- 🚩 **右键标记**：右键点击插旗，左键揭开
- ⏱️ **计时器**：实时显示游戏用时
- 💣 **地雷计数**：显示剩余未标记地雷数
- 🎨 **深色主题**：现代深色 UI 设计
- 📱 **响应式**：支持移动端操作

## 快速开始

直接在浏览器中打开 `index.html` 即可游玩。

```bash
# 本地启动（可选）
python3 -m http.server 8080
# 然后访问 http://localhost:8080
```

## 游戏规则

1. 点击格子揭开，目标是揭开所有非地雷格子
2. 数字表示周围 8 格中有几颗地雷
3. 右键点击可插旗标记疑似地雷
4. 踩到地雷即游戏结束
5. 揭开所有安全格子即获胜

## 技术栈

- HTML5
- CSS3 (Grid, Flexbox)
- Vanilla JavaScript (ES6+)

## 在线演示

[GitHub Pages 演示](https://ericchenc1.github.io/minesweeper-web)

---

Made with ❤️ by Eric
