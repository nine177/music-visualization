## 系统概述

本平台包含三个独立的音乐数据可视化模块，通过统一入口页面进行导航切换：

| 模块 | 数据来源 | 可视化类型 |
|------|----------|-----------|
| **乐潮宏观时空** | 中国音乐播放数据 + Spotify 周榜 | 8个联动视图（地图/唱盘/矩阵/河流图等） |
| **QQ音乐巅峰榜** | QQ音乐巅峰榜原始记录 | 旭日图（Sunburst） |
| **Spotify音频特征** | Spotify Top 200 音频特征数据 | 径向可视化（D3.js） |

---

## 环境依赖

### 必需

- **Python 3.6+**（用于启动 HTTP 服务器和 QQ 数据预处理）
- **现代浏览器**（Chrome / Edge / Firefox，推荐最新版）

### 无需安装

- 无需 Node.js
- 无需 npm / yarn
- 无需数据库
- ECharts、D3.js 等库已本地附带

---

## 快速启动（3步完成）

### 第1步：进入项目目录

```bash
cd hw
```

### 第2步：一键启动

```bash
./start.sh
```

或指定端口：

```bash
./start.sh 8080
```

脚本会自动：
- 检测并生成 QQ 音乐数据（如需要）
- 启动 HTTP 服务器

### 第3步：打开浏览器

访问控制台显示的地址（默认）：

```
http://localhost:9000/
```

---

## 手动启动（备选方案）

如果 `start.sh` 无法运行，可手动操作：

### 方式 A：使用 Python 内置服务器

```bash
cd hw
python3 -m http.server 9000
```

然后访问 `http://localhost:9000/`

### 方式 B：单独运行某个模块

```bash
# 仅运行乐潮宏观时空模块
cd hw/hw_visualize-main1/web
python3 -m http.server 8000
# 访问 http://localhost:8000/

# 仅运行 QQ 音乐模块
cd hw/qq/qq
python3 -m http.server 8001
# 访问 http://localhost:8001/

# 仅运行 Spotify 模块
cd hw/spotify/spotify
python3 -m http.server 8002
# 访问 http://localhost:8002/
```

---

## 数据加载方式

### 预处理数据已随仓库提供

所有可视化所需的 JSON 数据文件已生成并包含在仓库中：

```
hw/
├── hw_visualize-main1/web/data/
│   ├── china.json          # 中国音乐播放聚合数据
│   └── spotify.json        # Spotify 流派演变 + 歌曲生命周期
├── qq/qq/
│   └── sunburst.json       # QQ 音乐旭日图数据
└── spotify/spotify/
    └── data.json           # Spotify 音频特征数据
```

**克隆后可直接运行，无需额外数据处理。**

### 如需从原始数据重新生成

#### 乐潮宏观时空模块

```bash
cd hw/hw_visualize-main1/preprocess
python3 build_china.py      # 生成 china.json
python3 build_spotify.py    # 生成 spotify.json
```

依赖：仅 Python 标准库（`json`, `csv`, `collections` 等）

#### QQ 音乐模块

```bash
cd hw/qq/qq
python3 process.py raw_records.csv ./sunburst.json
```

依赖：`pandas`（可通过 `pip install pandas` 安装）

---

## 目录结构

```
hw/
├── index.html              # 主入口页面（导航栏 + iframe 容器）
├── start.sh                # 一键启动脚本
│
├── hw_visualize-main1/     # 模块一：乐潮宏观时空
│   ├── web/
│   │   ├── index.html      # 模块入口
│   │   ├── css/style.css   # 样式文件
│   │   ├── data/           # 预处理后的 JSON 数据
│   │   ├── lib/            # echarts.min.js + 中国地图 GeoJSON
│   │   └── src/
│   │       ├── main.js     # 入口与控制面板
│   │       ├── store.js    # 中央状态仓库（视图联动核心）
│   │       ├── dataService.js  # 数据加载与聚合逻辑
│   │       └── views/      # 8个视图模块
│   ├── preprocess/         # Python 预处理脚本
│   └── data/raw/           # 原始 CSV 数据
│
├── qq/qq/                  # 模块二：QQ音乐巅峰榜
│   ├── index.html          # 旭日图页面
│   ├── process.py          # 数据预处理脚本
│   ├── sunburst.json       # 已生成的数据
│   └── raw_records.csv     # 原始数据
│
└── spotify/spotify/        # 模块三：Spotify音频特征
    ├── spotify.html        # 径向可视化页面
    ├── app.js              # D3.js 可视化逻辑
    ├── styles.css          # 样式
    ├── d3.min.js           # D3.js 库
    └── data.json           # 音频特征数据
```

---

## 浏览器兼容性

- **推荐**：Chrome 90+ / Edge 90+ / Firefox 88+
- **最低要求**：支持 ES Modules (`<script type="module">`)
- **推荐分辨率**：1920×1080 或更高（部分模块为宽屏优化设计）
- **移动端**：不保证完美适配（桌面端优先）

---

## 常见问题

### Q: 端口被占用怎么办？

A: 使用其他端口：

```bash
./start.sh 8080
```

或手动关闭占用端口的进程：

```bash
# Linux/Mac
lsof -i :9000 | grep LISTEN
kill <PID>

# Windows (PowerShell)
netstat -ano | findstr :9000
taskkill /PID <PID> /F
```

### Q: Python 命令找不到？

A: 尝试以下命令：

```bash
python -m http.server 9000    # Windows
python3 -m http.server 9000   # Linux/Mac
py -m http.server 9000        # Windows (Python Launcher)
```

### Q: 页面空白或报错？

A: 按 F12 打开浏览器开发者工具，查看 Console（控制台）中的错误信息。

常见原因：
- 文件路径错误（确保从项目根目录启动服务器）
- 跨域问题（必须通过 HTTP 协议访问，不能直接用 `file://` 打开）

### Q: 如何部署到 GitHub Pages？

A: 将整个 `hw/` 目录推送到仓库的 `gh-pages` 分支即可自动部署。

---

## 技术栈

| 技术 | 用途 |
|------|------|
| HTML5 + CSS3 | 页面结构与样式 |
| JavaScript ES6+ | 交互逻辑（原生，无框架） |
| ECharts 5.5 | 地图、散点图、河流图等图表 |
| D3.js 4.x | 径向树形图（Spotify 模块） |
| Python 3 | 数据预处理脚本 |

---

