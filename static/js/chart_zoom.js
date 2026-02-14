/**
 * SGR Chart Zoom/Expansion Module
 * Decoupled for stability and cache-busting
 * Version: 1.0.6 [PRESENTATION READY]
 */

let modalChart = null;

function expandChart(sourceChartId, title) {
    console.log("%c[CHART ZOOM] Starting expansion for: " + sourceChartId, "color:#38bdf8; font-size:16px; font-weight:800;");

    // 1. Identification
    let sourceChart = null;
    if (sourceChartId === 'mainTrendsChart') sourceChart = charts.trends;
    else if (sourceChartId === 'rankStreamChart') sourceChart = charts.rank;
    else if (sourceChartId === 'typeCompareChart') sourceChart = charts.type;

    if (!sourceChart || !sourceChart.config) {
        console.error("[CHART ZOOM] Source chart missing!");
        return;
    }

    // 2. UI Hooking
    const overlay = document.getElementById('chartModalOverlay');
    const titleEl = document.getElementById('chartModalTitle');
    const container = document.querySelector('.expanded-chart-body');

    if (!overlay || !container) {
        console.error("[CHART ZOOM] Modal DOM elements missing!");
        return;
    }

    // 3. UI Setup
    titleEl.textContent = title;
    container.innerHTML = `
        <div style="position:absolute; top:50%; left:50%; transform:translate(-50%,-50%); text-align:center; width:100%;">
            <div style="color:#38bdf8; font-weight:900; font-size:1.6rem; margin-bottom:12px;">📊 AI 분석 차트 생성 중...</div>
            <div style="color:#64748b; font-size:1.1rem;">프레젠테이션 최적화 모드 (v106)</div>
        </div>
    `;
    overlay.classList.add('active');

    // 4. Instance Cleanup
    if (modalChart) {
        try { modalChart.destroy(); } catch (e) { }
        modalChart = null;
    }

    // 5. Deep Clone & Presentation Styling
    const clonedData = {
        labels: [...sourceChart.config.data.labels],
        datasets: sourceChart.config.data.datasets.map(ds => ({
            ...ds,
            data: Array.isArray(ds.data) ? [...ds.data] : ds.data,
            borderWidth: (ds.borderWidth || 2) * 1.5,
            pointRadius: Array.isArray(ds.pointRadius) ? ds.pointRadius.map(r => r * 1.5) : (ds.pointRadius || 3) * 2
        }))
    };

    const newConfig = {
        type: sourceChart.config.type,
        data: clonedData,
        options: {
            ...sourceChart.config.options,
            maintainAspectRatio: false,
            responsive: true,
            layout: { padding: { top: 40, right: 60, bottom: 40, left: 30 } },
            animation: { duration: 1000, easing: 'easeOutQuart' }
        }
    };

    // Scale Styling
    if (newConfig.options.scales) {
        Object.keys(newConfig.options.scales).forEach(key => {
            const sc = newConfig.options.scales[key];
            if (sc.ticks) { sc.ticks.font = { size: 15, weight: '600' }; sc.ticks.color = '#cbd5e1'; }
            if (sc.title) { sc.title.font = { size: 22, weight: '900' }; sc.title.color = '#ffffff'; sc.title.display = true; }
        });
    }

    // 6. Execution Loop
    setTimeout(() => {
        try {
            console.log("[CHART ZOOM] Rendering on clean canvas...");
            container.innerHTML = '';

            const canvas = document.createElement('canvas');
            canvas.style.width = '100%';
            canvas.style.height = '100%';
            container.appendChild(canvas);

            const rect = container.getBoundingClientRect();
            canvas.width = Math.floor(rect.width);
            canvas.height = Math.floor(rect.height);

            console.log("[CHART ZOOM] Target Size:", canvas.width, "x", canvas.height);

            if (canvas.width > 10 && canvas.height > 10) {
                modalChart = new Chart(canvas, newConfig);
                console.log("%c[CHART ZOOM] Success!", "color:#10b981; font-weight:800;");
                setTimeout(() => { if (modalChart) modalChart.resize(); }, 200);
            } else {
                throw new Error("Container dimensions too small. Modal failed to settle.");
            }
        } catch (err) {
            console.error("[CHART ZOOM] Render error:", err);
            container.innerHTML = `<div style="color:#ef4444; padding:3rem; text-align:center;"><h3>⚠️ 렌더링 실패</h3><p>${err.message}</p></div>`;
        }
    }, 1000);
}


function expandHTML(htmlContent, title) {
    console.log("%c[CONTENT ZOOM] Expanding HTML content: " + title, "color:#38bdf8; font-size:16px; font-weight:800;");

    const overlay = document.getElementById('chartModalOverlay');
    const titleEl = document.getElementById('chartModalTitle');
    const container = document.querySelector('.expanded-chart-body');

    if (!overlay || !container) {
        console.error("[CONTENT ZOOM] Modal DOM elements missing!");
        return;
    }

    titleEl.textContent = title;

    // Clear previous chart if any
    if (modalChart) {
        try { modalChart.destroy(); } catch (e) { }
        modalChart = null;
    }

    container.innerHTML = `
        <div style="width:100%; height:100%; display:flex; justify-content:center; align-items:center; overflow:auto; padding: 2rem;">
            <div style="width:100%; max-width:1400px;">
                ${htmlContent}
            </div>
        </div>
    `;

    // Enhance table styling for presentation
    const table = container.querySelector('table');
    if (table) {
        table.style.width = '100%';
        table.style.fontSize = '1.4rem'; // Increased font size

        const ths = table.querySelectorAll('th');
        ths.forEach(th => {
            th.style.fontSize = '1.5rem';
            th.style.padding = '1.5rem';
        });

        const tds = table.querySelectorAll('td');
        tds.forEach(td => {
            td.style.padding = '1.5rem';
        });
    }

    overlay.classList.add('active');
}

function closeChartModal(event) {
    const overlay = document.getElementById('chartModalOverlay');
    if (overlay) overlay.classList.remove('active');

    setTimeout(() => {
        if (modalChart) {
            modalChart.destroy();
            modalChart = null;
        }
        const container = document.querySelector('.expanded-chart-body');
        if (container) container.innerHTML = '';
    }, 450);
}
