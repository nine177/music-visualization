生成 Sunburst 数据并查看可视化

步骤：

1. 生成 `sunburst.json`

```bash
cd "$(dirname \"/Users/stddf/Downloads/data/output/output_qq_history  2021-2025/viz/process.py\")"
python3 process.py "/Users/stddf/Downloads/data/output/output_qq_history  2021-2025/raw_records.csv" ./sunburst.json
```

2. 启动本地静态服务器并打开浏览器：

```bash
cd /Users/stddf/Downloads/data/output/output_qq_history  2021-2025/viz
python3 -m http.server 8000
# 浏览器打开 http://localhost:8000/
```

说明：脚本会把每条记录作为大小为1的叶子节点，层级为 root -> 年份 -> 记录，旭日图圈层从内到外依次为年份。
