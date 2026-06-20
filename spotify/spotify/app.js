(() => {
  const metrics = [
    {
      id: 'danceability',
      title: '舞曲性',
      color: '#bf4d38',
      format: v => v.toFixed(3),
      description: '结合节拍、节奏稳定性等，数值在 0.0 到 1.0 之间，越大越适合跳舞。'
    },
    {
      id: 'energy',
      title: '能量',
      color: '#d9a13b',
      format: v => v.toFixed(3),
      description: '数值在 0.0 到 1.0 之间，代表歌曲的动态感和速度感（如重金属乐得分高，古典乐得分低）。'
    },
    {
      id: 'key',
      title: '调性',
      color: '#54718f',
      format: v => v.toFixed(0),
      description: '用数字代表音乐的根音（例如 0 = C, 1 = C♯/D♭, 2 = D 等）。如果检测不到则为 -1。'
    },
    {
      id: 'mode',
      title: '调式',
      color: '#8b5e6b',
      format: v => v.toFixed(0),
      description: '代表歌曲是大调还是小调（1 代表大调 Major，通常旋律较明快；0 代表小调 Minor，通常旋律较忧郁）。'
    },
    {
      id: 'time_signature',
      title: '拍号',
      color: '#4a7c7e',
      format: v => v.toFixed(0),
      description: '预测歌曲每小节有多少拍（例如常见的 3 拍子或 4 拍子）。'
    },
    {
      id: 'loudness',
      title: '整体响度',
      color: '#7a8c5c',
      format: v => v.toFixed(1),
      description: '以分贝（dB）为单位，对整首歌的音量进行平均。'
    },
    {
      id: 'speechiness',
      title: '语词率',
      color: '#a05a2c',
      format: v => v.toFixed(3),
      description: '数值在 0.0 到 1.0 之间。检测歌曲中是否存在人类说话的声音（值越高说明说唱、独白或有声书的属性越强）。'
    },
    {
      id: 'acousticness',
      title: '原声度',
      color: '#6b7a3a',
      format: v => v.toFixed(3),
      description: '数值在 0.0 到 1.0 之间，代表歌曲使用非电子乐器（如木吉他、钢琴）的置信度。'
    },
    {
      id: 'instrumentalness',
      title: '纯音乐度',
      color: '#9a7b8a',
      format: v => v.toFixed(4),
      description: '数值在 0.0 到 1.0 之间。预测歌曲中是否没有人声（值越接近 1.0，说明越可能是纯器乐）。'
    },
    {
      id: 'liveness',
      title: '现场感',
      color: '#c17a4a',
      format: v => v.toFixed(3),
      description: '数值在 0.0 到 1.0 之间。检测录音中是否有观众声音，值高代表这可能是一首 Live 现场版歌曲。'
    },
    {
      id: 'valence',
      title: '欢快度',
      color: '#e9a44e',
      format: v => v.toFixed(3),
      description: '数值在 0.0 到 1.0 之间。值越高代表音乐传达的情绪越积极、欢快、兴奋；值越低代表越消极、悲伤、愤怒。'
    },
    {
      id: 'tempo',
      title: '节拍率',
      color: '#7d6b9e',
      format: v => v.toFixed(1),
      description: '歌曲的整体速度，单位是 BPM（每分钟节拍数）。'
    }
  ];

  const width = 520;
  const height = 520;
  const innerRadius = 40;
  const maxBarRadius = 220;
  const chartPanel = d3.select('#chart-panel');
  const tooltip = d3.select('#tooltip');
  const buttonGroup = d3.select('#metric-buttons');

  d3.json('data.json')
    .then(rows => {
      const data = rows.map((row, index) => ({
        ...row,
        itemIndex: index,
        displayRank: row.rank || index + 1
      }));

      const buttons = buttonGroup.selectAll('button')
        .data(metrics)
        .join('button')
        .attr('type', 'button')
        .attr('class', 'metric-button')
        .classed('active', d => d.id === metrics[0].id)
        .text(d => d.title)
        .on('click', (event, metric) => {
          buttons.classed('active', d => d.id === metric.id);
          renderChart(metric, data);
        });

      renderChart(metrics[0], data);
    })
    .catch(error => {
      chartPanel.append('div')
        .attr('class', 'card')
        .text('无法加载 CSV 数据，请通过本地 HTTP 服务器打开此页面。');
      console.error(error);
    });

  function renderChart(metric, data) {
    chartPanel.selectAll('*').remove();

    const values = data.map(d => d[metric.id]);
    const [minValue, maxValue] = d3.extent(values);
    const scale = d3.scaleLinear()
      .domain([minValue, maxValue])
      .range([0, maxBarRadius]);
    const isModeMetric = metric.id === 'mode';
    const color = isModeMetric
      ? d => d.mode === 0 ? '#e3dac5' : metric.color
      : d3.scaleLinear()
          .domain([minValue, maxValue])
          .range(['#e3dac5', metric.color]);

    const card = chartPanel.append('article').attr('class', 'card');
    card.append('h2')
      .attr('class', 'card-title')
      .text(`当前维度：${metric.title} · ${metric.id}`);

    const svg = card.append('div')
      .attr('class', 'svg-container')
      .append('svg')
      .attr('width', width)
      .attr('height', height);

    const g = svg.append('g')
      .attr('transform', `translate(${width / 2}, ${height / 2})`);

    const angleStep = (Math.PI * 2) / data.length;
    const circleCount = 4;
    for (let i = 1; i <= circleCount; i++) {
      const radius = innerRadius + (maxBarRadius * i) / circleCount;
      g.append('circle')
        .attr('class', 'axis-ring')
        .attr('r', radius);
      g.append('text')
        .attr('class', 'axis-label')
        .attr('y', -radius - 6)
        .text(metric.format(minValue + (maxValue - minValue) * i / circleCount));
    }

    g.append('line')
      .attr('class', 'reference-line')
      .attr('x1', 0)
      .attr('y1', 0)
      .attr('x2', 0)
      .attr('y2', -(maxBarRadius + 22));

    const sortedData = [...data].sort((a, b) => b[metric.id] - a[metric.id]);
    const averageValue = d3.mean(values);
    const averagePosition = (maxValue === minValue)
      ? 0.5
      : Math.max(0, Math.min(1, (averageValue - minValue) / (maxValue - minValue)));
    const averageFormatter = metric.id === 'mode' ? v => v.toFixed(2) : metric.format;

    const barLines = g.selectAll('.bar')
      .data(sortedData)
      .join('line')
      .attr('class', 'bar')
      .attr('x1', 0)
      .attr('y1', 0)
      .attr('x2', d => {
        const len = isModeMetric ? maxBarRadius * 0.72 : scale(d[metric.id]);
        return Math.cos(-Math.PI / 2 + d.itemIndex * angleStep) * len;
      })
      .attr('y2', d => {
        const len = isModeMetric ? maxBarRadius * 0.72 : scale(d[metric.id]);
        return Math.sin(-Math.PI / 2 + d.itemIndex * angleStep) * len;
      })
      .attr('stroke', d => isModeMetric ? color(d) : color(d[metric.id]))
      .attr('stroke-width', 2)
      .on('mouseenter', (event, d) => {
        showTooltip(event, metric, d);
        barLines.classed('highlight', b => b === d);
      })
      .on('mousemove', event => moveTooltip(event))
      .on('mouseleave', () => {
        hideTooltip();
        barLines.classed('highlight', false);
      });

    const legend = card.append('div')
      .attr('class', 'legend')
      .html(`
        <strong>${metric.title}：</strong>${metric.description}<br />
        前200名数据，线段从圆心出发，${isModeMetric ? '线段长度固定，仅用颜色区分调式。' : '终点长度表示该特征值。'}
      `);

    const scaleBox = legend.append('div').attr('class', 'value-scale');
    const valueLine = scaleBox.append('div')
      .attr('class', 'value-line')
      .style('background', `linear-gradient(to right, #e3dac5 0%, ${metric.color} 100%)`);

    valueLine.append('div')
      .attr('class', 'avg-dot')
      .style('left', `${averagePosition * 100}%`);

    valueLine.on('mousemove', function(event) {
      const rect = this.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const ratio = Math.max(0, Math.min(1, x / rect.width));
      const targetValue = minValue + ratio * (maxValue - minValue);
      let closest = null;
      let minDiff = Infinity;
      sortedData.forEach(d => {
        const diff = Math.abs(d[metric.id] - targetValue);
        if (diff < minDiff) {
          minDiff = diff;
          closest = d;
        }
      });
      barLines.classed('highlight', d => d === closest);
    })
    .on('mouseleave', () => {
      barLines.classed('highlight', false);
    });

    const labelsRow = scaleBox.append('div').attr('class', 'value-labels');
    labelsRow.append('span')
      .attr('class', 'value-label min-label')
      .text(`最小 ${metric.format(minValue)}`);
    labelsRow.append('span')
      .attr('class', 'value-label avg-label')
      .style('left', `${averagePosition * 100}%`)
      .text(`平均 ${averageFormatter(averageValue)}`);
    labelsRow.append('span')
      .attr('class', 'value-label max-label')
      .text(`最大 ${metric.format(maxValue)}`);
  }

  function showTooltip(event, metric, d) {
    tooltip.style('opacity', 1)
      .html(`
        <strong>排名 #${d.displayRank}</strong><br />
        ${d.track_name}<br />
        ${d.artist_names}<br />
        ${metric.title}: ${metric.format(d[metric.id])}
      `);
    moveTooltip(event);
  }

  function moveTooltip(event) {
    tooltip.style('left', `${event.pageX + 16}px`)
      .style('top', `${event.pageY + 16}px`);
  }

  function hideTooltip() {
    tooltip.style('opacity', 0);
  }
})();
