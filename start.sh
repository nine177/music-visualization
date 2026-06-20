#!/bin/bash
# 音乐数据可视化平台统一启动脚本
# 使用方法: ./start.sh [端口]

set -e

PORT=${1:-9000}
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

echo "=========================================="
echo "  音乐数据可视化平台 · 启动脚本"
echo "=========================================="
echo ""

# 1. 生成 QQ 项目数据（如果需要）
QQ_DIR="$SCRIPT_DIR/qq/qq"
if [ -f "$QQ_DIR/raw_records.csv" ]; then
    if [ ! -f "$QQ_DIR/sunburst.json" ] || [ "$QQ_DIR/raw_records.csv" -nt "$QQ_DIR/sunburst.json" ]; then
        echo "[1/2] 生成 QQ 音乐数据文件..."
        cd "$QQ_DIR"
        python3 process.py raw_records.csv ./sunburst.json
        echo "      ✓ sunburst.json 已生成"
    else
        echo "[1/2] QQ 音乐数据已存在，跳过生成"
    fi
else
    echo "[1/2] 警告: 未找到 raw_records.csv，跳过数据生成"
fi

echo ""

# 2. 启动服务器
echo "[2/2] 启动 HTTP 服务器 (端口 $PORT)..."
cd "$SCRIPT_DIR"

# 检查端口是否被占用
if lsof -i:$PORT > /dev/null 2>&1; then
    echo "      端口 $PORT 已被占用，请使用其他端口: ./start.sh <端口>"
    echo "      或先关闭占用端口的进程"
    exit 1
fi

echo ""
echo "=========================================="
echo "  服务已启动!"
echo "=========================================="
echo ""
echo "  访问地址: http://localhost:$PORT/"
echo ""
echo "  包含三个可视化模块:"
echo "    • 乐潮宏观时空 - 8个联动视图"
echo "    • QQ音乐巅峰榜 - 旭日图"
echo "    • Spotify音频特征 - 径向可视化"
echo ""
echo "  按 Ctrl+C 停止服务器"
echo "=========================================="

python3 -m http.server $PORT