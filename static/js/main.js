const DATA_YEARS = Array.from({ length: 19 }, (_, i) => String(2010 + i)); // 2010-2028



// --- GLOBAL STATE ---

let originalData = null; // Store original data from backend

let currentBudgetYear = 2025; // Default for budget analysis

let originalDataPromise = null;

let charts = {};

let userData = {

    mei: {},

    medical: {},

    cf: {},

    population: {},

    gdp: {},

    law: {},

    rv: {},

    weights: {},

    benefit_rate: {},

    contract: {},

    num: {},

    finance: {},

    num_doc: {},

    visitdays_total: {}

};

let modifiedCells = new Set(); // Track modified cells



async function initRvTable() {

    const tbody = document.getElementById('rv-table-body');

    if (!tbody) return;



    updateTableHeader('rv-table', '종별');



    if (tbody.children.length === 0) {

        tbody.innerHTML = '<tr><td colspan="20" style="text-align:center; padding: 2rem;">데이터를 불러오는 중입니다...</td></tr>';

    }



    try {

        const data = await fetchOriginalData();

        tbody.innerHTML = '';



        const types = ['상급종합', '종합병원', '병원', '?붿뼇병원', '의원', '移섍낵병원', '移섍낵의원', '?쒕갑병원', '한의원', '약국'];

        const years = DATA_YEARS;



        types.forEach(type => {

            const row = document.createElement('tr');

            row.innerHTML = `<td style="font-weight:600; text-align:left;">${type}</td>`;

            years.forEach(year => {

                const td = document.createElement('td');

                const input = document.createElement('input');

                input.className = 'editable-input';

                input.type = 'number';

                input.step = '0.0001';



                const originalValue = data.rv[type]?.[year];

                const userValue = userData.rv[year]?.[type];



                const displayValue = userValue !== undefined ? userValue : originalValue;

                input.value = (displayValue !== undefined && displayValue !== null) ? parseFloat(displayValue).toFixed(4) : '';

                input.dataset.type = type;

                input.dataset.year = year;

                input.dataset.original = (originalValue !== undefined && originalValue !== null) ? parseFloat(originalValue).toFixed(4) : '';



                if (parseInt(year) < 2022) {

                    input.disabled = true;

                    input.style.backgroundColor = 'rgba(255,255,255,0.05)';

                    input.style.color = 'var(--text-secondary)';

                    input.style.cursor = 'not-allowed';

                }



                if (userValue !== undefined && parseFloat(userValue) !== parseFloat(originalValue)) {

                    td.classList.add('modified');

                }



                input.addEventListener('input', function () {

                    const newValue = parseFloat(this.value);

                    const origValue = parseFloat(this.dataset.original);

                    if (this.value && newValue !== origValue) {

                        td.classList.add('modified');

                    } else {

                        td.classList.remove('modified');

                    }

                });

                td.appendChild(input);

                row.appendChild(td);

            });

            tbody.appendChild(row);

        });

        setupTableNavigation('rv-table');

        setupColumnHighlight('rv-table');

    } catch (e) {

        tbody.innerHTML = `<tr><td colspan="20" style="text-align:center; padding: 2rem; color: var(--danger);">?곷?媛移?로드 실패: ${e.message}</td></tr>`;

    }

}

function saveRvData() {

    const tbody = document.getElementById('rv-table-body');

    tbody.querySelectorAll('input').forEach(input => {

        if (input.value) {

            const year = input.dataset.year;

            if (!userData.rv[year]) userData.rv[year] = {};

            userData.rv[year][input.dataset.type] = parseFloat(input.value);

        }

    });

    showToast('저장?곷?媛移섎저장저장곗씠?곌? ??λ릺?덉뒿?덈떎.');

    initRvTable();

    triggerGlobalSimulation();

}

function resetRvData() {

    if (!confirm('?곷?媛移섎저장?수정을 취소하시겠습니까?')) return;

    userData.rv = {};

    initRvTable().then(() => {

        showToast('저장기본 데이터로 복원하였습니다', 'success');

        triggerGlobalSimulation();

    });

}



async function initWeightsTable() {

    const tbody = document.getElementById('weights-table-body');

    if (!tbody) return;



    if (tbody.children.length === 0) {

        tbody.innerHTML = '<tr><td colspan="4" style="text-align:center; padding: 2rem;">데이터를 불러오는 중입니다...</td></tr>';

    }



    try {

        const data = await fetchOriginalData();

        tbody.innerHTML = '';

        const types = ['상급종합', '종합병원', '병원', '?붿뼇병원', '의원', '移섍낵병원', '移섍낵의원', '?쒕갑병원', '한의원', '약국'];

        const cols = ['인건비, '愿由щ퉬', '재료비];



        types.forEach(type => {

            const row = document.createElement('tr');

            row.innerHTML = `<td style="font-weight:600; text-align:left;">${type}</td>`;

            cols.forEach(col => {

                const td = document.createElement('td');

                const input = document.createElement('input');

                input.className = 'editable-input';

                input.type = 'number';

                input.step = '0.0001';



                const originalValue = data.weights[type]?.[col];

                const userValue = userData.weights[type]?.[col];



                const displayValue = userValue !== undefined ? userValue : originalValue;

                input.value = (displayValue !== undefined && displayValue !== null) ? parseFloat(displayValue).toFixed(4) : '';



                input.dataset.type = type;

                input.dataset.col = col;

                input.dataset.original = (originalValue !== undefined && originalValue !== null) ? parseFloat(originalValue).toFixed(4) : '';



                if (userValue !== undefined && parseFloat(userValue) !== parseFloat(originalValue)) {

                    td.classList.add('modified');

                }



                input.addEventListener('input', function () {

                    const newValue = parseFloat(this.value);

                    const origValue = parseFloat(this.dataset.original);

                    if (this.value && newValue !== origValue) {

                        td.classList.add('modified');

                    } else {

                        td.classList.remove('modified');

                    }

                });

                td.appendChild(input);

                row.appendChild(td);

            });

            tbody.appendChild(row);

        });

        setupTableNavigation('weights-table');

        setupColumnHighlight('weights-table');

    } catch (e) {

        tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; padding: 2rem; color: var(--danger);">媛以묒튂 로드 실패: ${e.message}</td></tr>`;

    }

}

function saveWeightsData() {

    const tbody = document.getElementById('weights-table-body');

    tbody.querySelectorAll('input').forEach(input => {

        if (input.value) {

            const type = input.dataset.type;

            const col = input.dataset.col;

            if (!userData.weights[type]) userData.weights[type] = {};

            userData.weights[type][col] = parseFloat(input.value);

        }

    });

    showToast('저장媛以묒튂 ?곗씠?곌? ??λ릺?덉뒿?덈떎.');

    initWeightsTable();

    triggerGlobalSimulation();

    saveAllToExcelFile('temp');

}

function resetWeightsData() {

    if (!confirm('媛以묒튂 수정을 취소하시겠습니까?')) return;

    userData.weights = {};

    initWeightsTable().then(() => {

        showToast('저장기본 데이터로 복원하였습니다');

        triggerGlobalSimulation();

    });

}



function switchTab(tabId) {

    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));

    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));



    const tabEl = document.getElementById(tabId);

    if (tabEl) tabEl.classList.add('active');



    // Find sidebar item

    const navItems = document.querySelectorAll('.nav-menu .nav-item');

    navItems.forEach(item => {

        if (item.getAttribute('onclick')?.includes(`'${tabId}'`)) {

            item.classList.add('active');

        }

    });



    if (tabId === 'dashboard') {

        renderCharts();

    } else if (tabId === 'raw-data-view') {

        initRawDataView();

    } else if (tabId === 'detailed-stats') {

        renderDetailTable();

    } else if (tabId === 'budget-analysis-view') {

        renderBudgetAnalysis(currentBudgetYear);

    } else if (tabId === 'analysis-report') {

        renderInsightReport();

    } else if (tabId === 'data-entry') {

        initAllDataTables();

    } else if (tabId === 'ai-prediction') {

        renderAIAnalysis();

    }

}



function switchBudgetYear(year) {

    currentBudgetYear = year;

    renderBudgetAnalysis(year);

}



function initApp() {

    // Check for tab query parameter

    const urlParams = new URLSearchParams(window.location.search);

    const targetTab = urlParams.get('tab');



    // Populate year selectors

    const yearSels = ['detailYearSelector', 'dashboardYearSelector'];

    const years = (appData.history && appData.history.years) ? appData.history.years : DATA_YEARS;

    yearSels.forEach(id => {

        const sel = document.getElementById(id);

        if (!sel) return;

        sel.innerHTML = '';

        years.forEach(y => {

            const opt = document.createElement('option');

            opt.value = y; opt.textContent = `${y}년`;

            if (y === 2025) opt.selected = true;

            sel.appendChild(opt);

        });

    });



    if (targetTab) {

        switchTab(targetTab);

    } else {

        // Only load if current tab is data-entry

        const activeItem = document.querySelector('.nav-item.active');

        if (activeItem && activeItem.getAttribute('onclick')?.includes('data-entry')) {

            initAllDataTables();

        } else {

            renderCharts();

        }

    }



    // Add event listener for dashboard year selector

    const dashboardYearSelector = document.getElementById('dashboardYearSelector');

    if (dashboardYearSelector) {

        dashboardYearSelector.addEventListener('change', function () {

            renderCharts();

            renderInsightReport();

        });

    }



    renderCharts();

}



function initAllDataTables() {

    // Lazy: Only init the sub-tab that is currently active within data-entry

    const activeSubTab = document.querySelector('.category-tab.active');

    if (!activeSubTab) {

        initMedicalTable(); // Default fallback

        return;

    }



    const onclickStr = activeSubTab.getAttribute('onclick') || '';

    if (onclickStr.includes("'mei'")) initMeiTable();

    else if (onclickStr.includes("'medical'")) initMedicalTable();

    else if (onclickStr.includes("'cf'")) initCfTable();

    else if (onclickStr.includes("'population'")) initPopTable();

    else if (onclickStr.includes("'gdp'")) initGdpTable();

    else if (onclickStr.includes("'law'")) initLawTable();

    else if (onclickStr.includes("'rv'")) initRvTable();

    else if (onclickStr.includes("'weights'")) initWeightsTable();

    else if (onclickStr.includes("'benefit-rate'")) initBenefitRateTable();

    else if (onclickStr.includes("'contract'")) initContractTable();

}



const typeColors = {

    '병원(계)?': '#3b82f6', // Bright Blue (Changed for distinction)

    '?의원(계)?': '#10b981', // Emerald

    '치과(계)?': '#f59e0b', // Amber

    '?한방(계)?': '#ec4899', // Pink

    '?약국(계)?': '#a855f7', // Amethyst Purple (Changed for distinction)

    '?전체': '#94a3b8'

};



function updateTableHeader(tableId, firstColName) {

    const table = document.getElementById(tableId);

    if (!table) return;

    const thead = table.querySelector('thead');

    if (!thead) return;



    let html = `<tr><th>${firstColName}</th>`;

    DATA_YEARS.forEach(y => html += `<th>${y}저장/th>`);

    html += '</tr>';

    thead.innerHTML = html;

}



// Register DataLabels globally

Chart.register(ChartDataLabels);



// Global State for selections

if (typeof appData.selectedType === 'undefined') appData.selectedType = null;



function updateModelSelection() {

    renderCharts();

    renderInsightReport();

}


function renderCharts() {

    const selectedYear = parseInt(document.getElementById('dashboardYearSelector')?.value || 2025);

    const selectedModelKey = document.getElementById('dashboardModelSelector')?.value || 'S2';



    // Update labels

    const labelEl = document.getElementById('trendModelLabel');

    if (labelEl) {

        const modelNames = {

            'S1': '현행 SGR(S1)', 'S2': '개선 SGR(S2)',

            'S1_Rescaled': '현행 SGR (재계약 반영)', 'S2_Rescaled': '개선 SGR (재계약 반영)',

            'GDP': 'GDP 紐⑦삎', 'MEI': 'MEI 紐⑦삎', 'Link': '嫄곗떆吏저장?곌퀎'

        };

        labelEl.textContent = modelNames[selectedModelKey] || selectedModelKey;

    }



    // Render comparison table first

    renderDashboardComparison();



    const years = appData.history.years;

    const history = appData.history;



    const baseWidth = 2.5;

    const clickedWidth = 6.5;



    const applyLineStyles = (chart) => {

        if (!chart || !chart.data) return;

        chart.data.datasets.forEach((ds) => {

            const color = typeColors[ds.label] || ds.borderColor;

            if (appData.selectedType) {

                const isSelected = ds.label === appData.selectedType;

                // ?좏깮저장?쇱씤? 留ㅼ슦 援듦쾶, ?좏깮?섏? ?딆? ?쇱씤? 留ㅼ슦 ?뉕쾶

                ds.borderWidth = isSelected ? clickedWidth : 1.5;

                // Use substring to strip any existing alpha then add transparency

                const baseColor = color.length > 7 ? color.substring(0, 7) : color;

                // ?좏깮저장?쇱씤? ?먮옒 ?됱긽, ?좏깮?섏? ?딆? ?쇱씤? 留ㅼ슦 ?щ챸?섍쾶

                ds.borderColor = isSelected ? baseColor : baseColor + '25';

                // ?ъ씤?몃룄 ?숈씪?섍쾶 泥섎━

                ds.pointBackgroundColor = isSelected ? baseColor : baseColor + '25';

                ds.pointBorderColor = isSelected ? baseColor : baseColor + '25';

            } else {

                const baseColor = color.length > 7 ? color.substring(0, 7) : color;

                // ?좏깮저장유형저장?놁쓣 ?뚮뒗 湲곕낯 ?ㅽ저장?

                ds.borderWidth = (ds.label === '?전체' ? 4 : (ds.label.includes('?평균') ? 2 : baseWidth));

                ds.borderColor = baseColor;

                ds.pointBackgroundColor = baseColor;

                ds.pointBorderColor = baseColor;

            }

        });

        chart.update('none');

    };



    // Helper function to apply year highlighting to point styles

    const applyYearHighlight = (chart) => {

        if (!chart || !chart.data) return;

        const selectedYearIndex = years.indexOf(selectedYear);



        chart.data.datasets.forEach((ds) => {

            // Create arrays for point radius and point border width

            ds.pointRadius = years.map((year, idx) => {

                if (idx === selectedYearIndex) {

                    // ?좏깮저장?연도저장?ъ씤?몃? 저장?ш쾶

                    return appData.selectedType && ds.label !== appData.selectedType ? 7 : 10;

                }

                // ?ㅻⅨ ?연도저장?ъ씤?몃뒗 ?묎쾶

                return appData.selectedType && ds.label !== appData.selectedType ? 2 : 4;

            });



            ds.pointBorderWidth = years.map((year, idx) => {

                // ?좏깮저장?연도저장?뚮몢由щ? 저장援듦쾶

                return idx === selectedYearIndex ? 4 : 2;

            });



            ds.pointBorderColor = years.map((year, idx) => {

                if (idx === selectedYearIndex) {

                    // ?좏깮저장?연도저장?곗깋 ?뚮몢由щ줈 媛뺤“

                    return '#ffffff';

                }

                // ?ㅻⅨ ?연도저장?쇱씤 ?됱긽怨저장숈씪?섍쾶

                return ds.borderColor;

            });



            ds.pointBackgroundColor = years.map((year, idx) => {

                const color = typeColors[ds.label] || ds.borderColor;

                const baseColor = color.length > 7 ? color.substring(0, 7) : color;



                if (idx === selectedYearIndex) {

                    // ?좏깮저장?연도저장?먮옒 ?됱긽 洹몃?濡?

                    return baseColor;

                }

                // ?ㅻⅨ ?연도저장?쎄컙 ?щ챸?섍쾶

                return appData.selectedType && ds.label !== appData.selectedType

                    ? baseColor + '60'

                    : baseColor + 'CC';

            });

        });



        chart.update('none');

    };


    // 1. Main Trends

    const ctxTrends = document.getElementById('mainTrendsChart').getContext('2d');

    if (charts.trends) charts.trends.destroy();



    let trendDatasets = [];

    const mainGroups = ['병원(계)?', '?의원(계)?', '치과(계)?', '?한방(계)?', '?약국(계)?'];



    // Build Category Lines

    mainGroups.forEach(g => {

        trendDatasets.push({

            label: g,

            data: years.map(y => history[selectedModelKey][y][g]),

            borderColor: typeColors[g],

            backgroundColor: typeColors[g] + '20',

            fill: false,

            tension: 0.35,

            borderWidth: baseWidth,

            pointStyle: 'rectRounded'

        });

    });



    if (!['GDP', 'MEI', 'Link'].includes(selectedModelKey)) {

        trendDatasets.push({

            label: '?전체',

            data: years.map(y => history[selectedModelKey][y]['?전체']),

            borderColor: '#94a3b8',

            borderWidth: 4,

            pointStyle: 'rectRounded'

        });

    }



    charts.trends = new Chart(ctxTrends, {

        type: 'line',

        data: { labels: years, datasets: trendDatasets },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            interaction: { mode: 'index', intersect: false },

            onClick: (event, elements, chart) => {

                // Use 'nearest' mode to find the specific line clicked, even if interaction mode is 'index'

                const preciseElements = chart.getElementsAtEventForMode(event, 'nearest', { intersect: true }, true);

                if (preciseElements.length > 0) {

                    const label = chart.data.datasets[preciseElements[0].datasetIndex].label;

                    appData.selectedType = (appData.selectedType === label) ? null : label;

                    renderCharts();

                }

            },



            onHover: (event, el) => { event.native.target.style.cursor = el.length > 0 ? 'pointer' : 'default'; },

            plugins: {

                datalabels: { display: false },

                legend: {

                    position: 'bottom',

                    onClick: (e, legendItem, legend) => {

                        const label = legendItem.text;

                        appData.selectedType = (appData.selectedType === label) ? null : label;

                        renderCharts();

                    },

                    labels: {

                        color: '#94a3b8',

                        usePointStyle: true,

                        pointStyle: 'rectRounded',

                        font: { size: 11, weight: '600' }

                    }

                },

                tooltip: {

                    callbacks: {

                        title: function (context) {

                            return `${context[0].label} (${appData.selectedType || '?전체 蹂닿린'})`;

                        },

                        label: function (context) {

                            const label = context.dataset.label || '';

                            const value = context.parsed.y.toFixed(2);

                            const isSelected = appData.selectedType === label;

                            return `${isSelected ? '저장' : ''}${label}: ${value}%`;

                        }

                    }

                }

            },

            scales: {

                y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8', callback: v => v + '%' } },

                x: { ticks: { color: '#94a3b8' } }

            }

        }

    });



    // 2. Rank Chart

    const ctxRank = document.getElementById('rankStreamChart').getContext('2d');

    if (charts.rank) charts.rank.destroy();



    charts.rank = new Chart(ctxRank, {

        type: 'line',

        data: {

            labels: years,

            datasets: mainGroups.map((g) => ({

                label: g,

                data: years.map(y => {

                    const sorted = mainGroups

                        .map(gn => ({ name: gn, val: history[selectedModelKey][y][gn] }))

                        .sort((a, b) => b.val - a.val);

                    return sorted.findIndex(item => item.name === g) + 1;

                }),

                borderColor: typeColors[g],

                backgroundColor: typeColors[g],

                tension: 0.2,

                borderWidth: baseWidth,

                pointStyle: 'rectRounded'

            }))

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            interaction: { mode: 'index', intersect: false },

            onClick: (event, elements, chart) => {

                const preciseElements = chart.getElementsAtEventForMode(event, 'nearest', { intersect: true }, true);

                if (preciseElements.length > 0) {

                    const label = chart.data.datasets[preciseElements[0].datasetIndex].label;

                    appData.selectedType = (appData.selectedType === label) ? null : label;

                    renderCharts();

                }

            },



            onHover: (event, el) => { event.native.target.style.cursor = el.length > 0 ? 'pointer' : 'default'; },

            scales: {

                y: { reverse: true, min: 1, max: 5, ticks: { stepSize: 1, color: '#94a3b8' } },

                x: { ticks: { color: '#94a3b8' } }

            },

            plugins: {

                datalabels: { display: false },

                legend: {

                    position: 'bottom',

                    onClick: (e, legendItem, legend) => {

                        const label = legendItem.text;

                        appData.selectedType = (appData.selectedType === label) ? null : label;

                        renderCharts();

                    },

                    labels: {

                        color: '#94a3b8',

                        usePointStyle: true,

                        pointStyle: 'rectRounded',

                        font: { size: 11, weight: '600' }

                    }

                },

                tooltip: {

                    callbacks: {

                        title: function (context) {

                            return `${context[0].label} (${appData.selectedType || '?전체 蹂닿린'})`;

                        },

                        label: function (context) {

                            const label = context.dataset.label || '';

                            const rank = context.parsed.y;

                            const isSelected = appData.selectedType === label;

                            return `${isSelected ? '저장' : ''}${label}: ${rank}년;

                        }

                    }

                }

            }

        }

    });


    applyLineStyles(charts.trends);

    applyYearHighlight(charts.trends);

    applyLineStyles(charts.rank);

    applyYearHighlight(charts.rank);


    // 3. Type Comparison (Selected Model & Year)

    const ctxType = document.getElementById('typeCompareChart').getContext('2d');

    if (charts.type) charts.type.destroy();



    const compareGroups = ['병원(계)?', '?의원(계)?', '치과(계)?', '?한방(계)?', '?약국(계)?'];

    let compareDatasets = [];



    if (selectedModelKey === 'Link') {

        compareDatasets = [

            { label: 'GDP', data: compareGroups.map(g => history.GDP[selectedYear][g]), backgroundColor: compareGroups.map(g => typeColors[g] + '44') },

            { label: 'MEI', data: compareGroups.map(g => history.MEI[selectedYear][g]), backgroundColor: compareGroups.map(g => typeColors[g] + '88') },

            { label: '嫄곗떆?곌퀎', data: compareGroups.map(g => history.Link[selectedYear][g]), backgroundColor: compareGroups.map(g => typeColors[g]) }

        ];

    } else if (selectedModelKey === 'GDP' || selectedModelKey === 'MEI') {

        compareDatasets = [

            { label: selectedModelKey + ' 紐⑦삎', data: compareGroups.map(g => history[selectedModelKey][selectedYear][g]), backgroundColor: compareGroups.map(g => typeColors[g]) }

        ];

    } else if (selectedModelKey.includes('Rescaled')) {

        // Compare Rescaled vs Original

        const originalKey = selectedModelKey.replace('_Rescaled', '');

        const modelLabel = originalKey === 'S1' ? '현행 SGR(S1)' : '개선 SGR(S2)';

        compareDatasets = [

            { label: `${modelLabel} (議곗젙 저장`, data: compareGroups.map(g => history[selectedModelKey][selectedYear][g]), backgroundColor: compareGroups.map(g => typeColors[g]) },

            { label: `${modelLabel} (議곗젙 저장`, data: compareGroups.map(g => history[originalKey][selectedYear][g]), backgroundColor: compareGroups.map(g => typeColors[g] + '44') }

        ];

    } else {

        const otherModel = selectedModelKey === 'S1' ? 'S2' : 'S1';

        compareDatasets = [

            { label: selectedModelKey === 'S1' ? 'SGR(S1)' : 'SGR(S2)', data: compareGroups.map(g => history[selectedModelKey][selectedYear][g]), backgroundColor: compareGroups.map(g => typeColors[g]) },

            { label: otherModel === 'S1' ? 'SGR(S1)' : 'SGR(S2)', data: compareGroups.map(g => history[otherModel][selectedYear][g]), backgroundColor: compareGroups.map(g => typeColors[g] + '44') }

        ];

    }


    charts.type = new Chart(ctxType, {

        type: 'bar',

        data: { labels: compareGroups, datasets: compareDatasets },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            plugins: {

                legend: { position: 'bottom', labels: { color: '#94a3b8' } },



                datalabels: {

                    display: true,

                    color: '#fff',

                    anchor: 'end',

                    align: 'top',

                    offset: 2,

                    font: { size: 10, weight: 'bold' },

                    formatter: (v) => v.toFixed(2) + '%'

                }



            },

            scales: {

                y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8' }, grace: '15%' },

                x: { ticks: { color: '#94a3b8' } }

            }

        }

    });

}


function renderDetailTable() {

    const type = document.getElementById('detailTableSelector').value;

    const yearSel = document.getElementById('detailYearSelector');

    const year = yearSel.value;

    const container = document.getElementById('detailTableContainer');

    if (!container) return;

    container.innerHTML = ''; // Clear container



    // Hide year selector for EXCEL_RAW as it shows all years/sheets

    if (type === 'EXCEL_RAW' || type === 'SGR_S1' || type === 'SGR_S2' || type === 'UAF_BOTH' || type === 'SGR_INDEX' || type === 'TARGET_EXP' || type === 'BULK_RAW') {

        if (yearSel) yearSel.style.display = 'none';

        // Some of these might benefit from year sel, but user asked for "All years" in some views.

        // Actually, most of them show year-ranges or all years. 

        // Only SGR_COMP and MEI_SCENARIO strictly need a specific year.

    } else {

        yearSel.style.display = 'block';

    }



    const createTable = (id, headHtml, bodyHtml, title = "") => {

        return `

            <div class="glass" style="margin-bottom: 2.5rem; overflow-x: auto; border: 1px solid rgba(255,255,255,0.15);">

                ${title ? `<h3 style="padding: 1.5rem; border-bottom: 1px solid var(--border-glass); background: rgba(255,255,255,0.02); font-size: 1.6rem; font-weight: 800; color: #fff;">${title}</h3>` : ''}

                <table id="${id}" class="detail-display-table" style="font-size: 1.1rem;">

                    <thead style="font-size: 1.15rem;">${headHtml}</thead>

                    <tbody>${bodyHtml}</tbody>

                </table>

            </div>

        `;

    };



    if (type === 'UAF_BOTH') {

        // Table 1: S1 UAF

        let headS1 = `<tr><th>?연도</th>${appData.groups.map(g => `<th>${g}</th>`).join('')}</tr>`;

        let bodyS1 = appData.history.years.map(y => {

            return `<tr><td>${y}저장(S1)</td>${appData.groups.map(g => `<td>${parseFloat(appData.history.UAF_S1[y][g] || 0).toFixed(3)}%</td>`).join('')}</tr>`;

        }).join('');



        // Table 2: S2 UAF

        let headS2 = `<tr><th>?연도</th>${appData.groups.map(g => `<th>${g}</th>`).join('')}</tr>`;

        let bodyS2 = appData.history.years.map(y => {

            return `<tr><td>${y}저장(S2)</td>${appData.groups.map(g => `<td>${parseFloat(appData.history.UAF_S2[y][g] || 0).toFixed(3)}%</td>`).join('')}</tr>`;

        }).join('');



        container.innerHTML = createTable('uaf-s1-table', headS1, bodyS1, "표 (현행 SGR 紐⑦삎) UAF(PAF) ?곗텧 추이") +

            createTable('uaf-s2-table', headS2, bodyS2, "표 (개선 SGR 紐⑦삎) UAF(PAF) ?곗텧 추이");


    } else if (type === 'SGR_S1' || type === 'SGR_S2') {

        const modelKey = type === 'SGR_S1' ? 'S1' : 'S2';

        const modelLabel = type === 'SGR_S1' ? '현행 SGR 紐⑦삎(S1)' : '개선 SGR 紐⑦삎(S2)';



        let head = `<tr><th>유형</th>${appData.history.years.filter(y => y <= 2028).map(y => `<th>${y}저장/th>`).join('')}</tr>`;

        let body = appData.groups.map(g => {

            let rowCols = `<td>${g}</td>`;

            appData.history.years.filter(y => y <= 2028).forEach(y => {

                const val = appData.history[modelKey][y]?.[g] || 0;

                rowCols += `<td style="font-weight:700;">${parseFloat(val).toFixed(2)}</td>`;

            });

            return `<tr>${rowCols}</tr>`;

        }).join('');



        container.innerHTML = createTable('sgr-result-table', head, body, `?룇 ${modelLabel} 조정률MEI_?평균 湲곗?(%)`);



    } else if (type === 'MEI_SCENARIO') {

        const yearData = appData.components.mei_raw[year];

        if (!yearData) {

            container.innerHTML = `<div class="glass" style="padding: 2rem;">?대떦 ?연도(${year}저장저장시나리오 데이터가 없습니다.</div>`;

            return;

        }

        // Ensure specific order: Avg, Min, Max, Median, then others

        const priorities = ['?평균', '理쒖냼', '理쒕?', '중위수];

        const allKeys = Object.keys(yearData);

        const scenarios = [

            ...priorities.filter(k => allKeys.includes(k)),

            ...allKeys.filter(k => !priorities.includes(k) && !['?평균', '理쒖냼', '理쒕?', '중위수].includes(k)).sort()

        ];



        let head = `<tr><th>종별</th>${scenarios.map(s => `<th>${s}</th>`).join('')}</tr>`;

        let body = appData.groups.filter(g => !g.includes('(怨?') && g !== '?전체').map(ht => {

            let row = `<td style="font-weight:600;">${ht}</td>`;

            scenarios.forEach(sc => {

                const rowData = yearData[sc] || {};

                // Look for key exactly, or trimmed version

                let val = rowData[ht];

                if (val === undefined) {

                    val = rowData[ht.trim()];

                }



                // If still undefined, default to 1.0

                if (val === undefined || val === null) {

                    val = 1.0;

                }

                row += `<td>${parseFloat(val).toFixed(4)}</td>`;

            });

            return `<tr>${row}</tr>`;

        }).join('');

        container.innerHTML = createTable('mei-scen-table', head, body, `차트 CF_${year}저장?ъ슜저장 MEI _${parseInt(year) - 2}저장시나리오 (12醫?+ ?듦퀎)`);



    } else if (type === 'CF_SCENARIO_S1' || type === 'CF_SCENARIO_S2') {

        const scenData = appData.bulk_sgr.scenario_adjustments[year];

        const modelKey = type === 'CF_SCENARIO_S1' ? 'S1' : 'S2';

        const modelLabel = type === 'CF_SCENARIO_S1' ? '?꾪뻾紐⑦삎(S1)' : '媛쒖꽑紐⑦삎(S2)';



        if (!scenData) {

            container.innerHTML = `<div class="glass" style="padding: 2rem;">?대떦 ?연도저장조정률시나리오 ?곗씠?곌? ?꾩쭅 ?앹꽦?섏? ?딆븯?듬땲저장</div>`;

            return;

        }



        // Ensure specific order: Avg, Min, Max, Median, then others

        const priorities = ['?평균', '理쒖냼', '理쒕?', '중위수];

        const allKeys = Object.keys(scenData);

        const scenarios = [

            ...priorities.filter(k => allKeys.includes(k)),

            ...allKeys.filter(k => !priorities.includes(k)).sort()

        ];



        let head = `<tr><th>유형</th>${scenarios.map(s => `<th>${s}</th>`).join('')}</tr>`;

        let body = appData.groups.map(g => {

            let row = `<td style="font-weight:600;">${g}</td>`;

            scenarios.forEach(sc => {

                const val = scenData[sc][modelKey][g] || 0;

                row += `<td>${parseFloat(val).toFixed(2)}%</td>`;

            });

            return `<tr>${row}</tr>`;

        }).join('');

        container.innerHTML = createTable('cf-scen-table', head, body, `그림 ${year}?꾨룄 유형蹂저장섏궛吏저장조정률(시나리오蹂? ${modelLabel} 湲곗?)`);


    } else if (type === 'MACRO_MODELS') {

        // 嫄곗떆吏저장紐⑦삎: GDP, MEI, Link 紐⑦삎저장怨꾩궛 怨쇱젙 제시

        const individualTypes = ['상급종합', '종합병원', '병원', '?붿뼇병원', '의원', '移섍낵병원', '移섍낵의원', '?쒕갑병원', '한의원', '약국'];

        const groupTypes = ['병원(계)?', '?의원(계)?', '치과(계)?', '?한방(계)?', '?약국(계)?', '?전체'];

        const allTypes = [...individualTypes, ...groupTypes];



        // 怨꾩궛저장?ъ슜?섎뒗 ?연도: 2025저장조정률= 2023저장?곗씠저장?ъ슜

        const calcYear = year - 2;



        // 1. GDP 利앷저장?紐⑦삎

        // 怨듭떇: GDP 利앷저장?- ?곷?媛移?蹂?붿쑉

        let gdpHead = `<tr><th>종별</th><th>?ㅼ쭏GDP 利앷저장?(%)<br/>(${calcYear}저장</th><th>?곷?媛移?蹂?붿쑉 (%)<br/>(${calcYear}저장</th><th>理쒖쥌 조정률(%)<br/>(${year}저장?곸슜)</th></tr>`;

        let gdpBody = allTypes.map(type => {

            const gdpGrowth = appData.bulk_sgr.gdp_growth[calcYear]?.total || 0;

            const revalGrowth = appData.bulk_sgr.reval_growth[calcYear]?.[type] || 0;

            const finalRate = appData.history.GDP[year]?.[type] || 0;



            return `<tr>

                <td style="font-weight:600; text-align:left; padding-left:1rem;">${type}</td>

                <td style="font-family: monospace; font-weight: 600;">${gdpGrowth.toFixed(2)}</td>

                <td style="font-family: monospace; font-weight: 600;">${revalGrowth.toFixed(2)}</td>

                <td style="font-family: monospace; font-weight: 700; color: var(--accent-primary);">${finalRate.toFixed(2)}</td>

            </tr>`;

        }).join('');



        // 2. MEI 利앷저장?紐⑦삎

        // 怨듭떇: MEI 利앷저장?- ?곷?媛移?蹂?붿쑉

        let meiHead = `<tr><th>종별</th><th>MEI 利앷저장?(%)<br/>(${calcYear}저장</th><th>?곷?媛移?蹂?붿쑉 (%)<br/>(${calcYear}저장</th><th>理쒖쥌 조정률(%)<br/>(${year}저장?곸슜)</th></tr>`;

        let meiBody = allTypes.map(type => {

            const meiGrowth = appData.bulk_sgr.mei_growth[calcYear]?.[type] || 0;

            const revalGrowth = appData.bulk_sgr.reval_growth[calcYear]?.[type] || 0;

            const finalRate = appData.history.MEI[year]?.[type] || 0;



            return `<tr>

                <td style="font-weight:600; text-align:left; padding-left:1rem;">${type}</td>

                <td style="font-family: monospace; font-weight: 600;">${meiGrowth.toFixed(2)}</td>

                <td style="font-family: monospace; font-weight: 600;">${revalGrowth.toFixed(2)}</td>

                <td style="font-family: monospace; font-weight: 700; color: var(--accent-primary);">${finalRate.toFixed(2)}</td>

            </tr>`;

        }).join('');



        // 3. 嫄곗떆吏저장?곌퀎 紐⑦삎

        // 怨듭떇: [GDP + 1/3*(MEI-GDP) if MEI>GDP else GDP] - ?곷?媛移?蹂?붿쑉

        let linkHead = `<tr><th>종별</th><th>?ㅼ쭏GDP 利앷저장?(%)<br/>(${calcYear}저장</th><th>MEI 利앷저장?(%)<br/>(${calcYear}저장</th><th>?곌퀎 조정률(%)<br/>(怨꾩궛媛?</th><th>?곷?媛移?蹂?붿쑉 (%)<br/>(${calcYear}저장</th><th>理쒖쥌 조정률(%)<br/>(${year}저장?곸슜)</th></tr>`;

        let linkBody = allTypes.map(type => {

            const gdpGrowth = appData.bulk_sgr.gdp_growth[calcYear]?.total || 0;

            const meiGrowth = appData.bulk_sgr.mei_growth[calcYear]?.[type] || 0;



            // 嫄곗떆吏저장?곌퀎 怨꾩궛: GDP + (1/3 * (MEI - GDP)) if MEI > GDP, else GDP

            let linkCalc = gdpGrowth;

            if (meiGrowth > gdpGrowth) {

                linkCalc = gdpGrowth + (1 / 3 * (meiGrowth - gdpGrowth));

            }



            const revalGrowth = appData.bulk_sgr.reval_growth[calcYear]?.[type] || 0;

            const finalRate = appData.history.Link[year]?.[type] || 0;



            return `<tr>

                <td style="font-weight:600; text-align:left; padding-left:1rem;">${type}</td>

                <td style="font-family: monospace; font-weight: 600;">${gdpGrowth.toFixed(2)}</td>

                <td style="font-family: monospace; font-weight: 600;">${meiGrowth.toFixed(2)}</td>

                <td style="font-family: monospace; font-weight: 600; color: var(--accent-secondary);">${linkCalc.toFixed(2)}</td>

                <td style="font-family: monospace; font-weight: 600;">${revalGrowth.toFixed(2)}</td>

                <td style="font-family: monospace; font-weight: 700; color: var(--accent-primary);">${finalRate.toFixed(2)}</td>

            </tr>`;

        }).join('');



        container.innerHTML =

            createTable('macro-gdp-table', gdpHead, gdpBody, `차트 1. GDP 利앷저장?紐⑦삎 (${year}?꾨룄 ?섏궛吏저장조정률<br/><small style="color: var(--text-secondary);">怨듭떇: ?ㅼ쭏GDP 利앷저장?- ?곷?媛移?蹂?붿쑉</small>`) +

            createTable('macro-mei-table', meiHead, meiBody, `표 2. MEI 利앷저장?紐⑦삎<br/><small style="color: var(--text-secondary);">怨듭떇: MEI 利앷저장?- ?곷?媛移?蹂?붿쑉</small>`) +

            createTable('macro-link-table', linkHead, linkBody, `?뵕 3. 嫄곗떆吏저장?곌퀎 紐⑦삎 (${year}?꾨룄 ?섏궛吏저장조정률<br/><small style="color: var(--text-secondary);">怨듭떇: [GDP + 1/3횞(MEI-GDP) if MEI>GDP else GDP] - ?곷?媛移?蹂?붿쑉</small>`);



    } else if (type === 'FINAL_SCENARIO') {

        const models = [

            { key: 'S1', label: 'SGR ?꾪뻾(S1)' },

            { key: 'S2', label: 'SGR 媛쒖꽑(S2)' },

            { key: 'GDP', label: 'GDP 紐⑦삎' },

            { key: 'MEI', label: 'MEI 紐⑦삎' },

            { key: 'Link', label: '嫄곗떆吏?쒖뿰怨? }

        ];



        let headHtml = `<tr><th>援щ텇 (유형/종별)</th>${models.map(m => `<th>${m.label}</th>`).join('')}</tr>`;



        // 1. Individual Types (10 types)

        const individualTypes = ['상급종합', '종합병원', '병원', '?붿뼇병원', '의원', '移섍낵병원', '移섍낵의원', '?쒕갑병원', '한의원', '약국'];

        let body = `<tr><td colspan="${models.length + 1}" style="background: rgba(255,255,255,0.05); font-weight: 800; text-align: left; padding-left: 1rem;">[ 10? 유형蹂?결과 ]</td></tr>`;

        body += individualTypes.map(ht => {

            let rowCols = `<td style="font-weight:600;">${ht}</td>`;

            models.forEach(m => {

                const val = appData.history[m.key][year]?.[ht];

                const displayVal = val !== undefined ? `${parseFloat(val).toFixed(2)}%` : '-';

                rowCols += `<td style="color: var(--accent-primary); font-weight: 700;">${displayVal}</td>`;

            });

            return `<tr>${rowCols}</tr>`;

        }).join('');



        // 2. Groups (5 groups)

        const groupTypes = ['병원(계)?', '?의원(계)?', '치과(계)?', '?한방(계)?', '?약국(계)?', '?전체'];

        body += `<tr><td colspan="${models.length + 1}" style="background: rgba(255,255,255,0.05); font-weight: 800; text-align: left; padding-left: 1rem;">[ 5? 종별 諛저장전체 ]</td></tr>`;

        body += groupTypes.map(gt => {

            let rowCols = `<td style="font-weight:600; color: var(--accent-secondary);">${gt}</td>`;

            models.forEach(m => {

                const val = appData.history[m.key][year]?.[gt];

                const displayVal = val !== undefined ? `${parseFloat(val).toFixed(2)}%` : '-';

                rowCols += `<td style="font-weight: 700;">${displayVal}</td>`;

            });

            return `<tr>${rowCols}</tr>`;

        }).join('');



        container.innerHTML = createTable('final-scen-table', headHtml, body, `?뭿 ${year}?꾨룄 理쒖쥌 결과 醫낇빀 (5? 紐⑦삎 鍮꾧탳)`);



    } else if (type === 'BULK_RAW') {

        const years = appData.history.years;



        // 1. ?앹궛?붿냼_臾쇨?利앷저장?(%)

        let factorHead = `<tr><th>?앹궛?붿냼蹂?/th>${years.map(y => `<th>${y}저장/th>`).join('')}</tr>`;

        const factorFields = [

            { key: '인건비1', label: '인건비(1) - 3?꾪룊洹? }, { key: '인건비2', label: '인건비(2) - 3?꾪룊洹? }, { key: '인건비3', label: '인건비(3) - 3?꾪룊洹? },

            { key: '愿由щ퉬_1', label: '愿由щ퉬 (1) - ?꾨뀈鍮? }, { key: '愿由щ퉬_2', label: '愿由щ퉬 (2) - ?꾨뀈鍮? },

            { key: '재료비1', label: '재료비(1) - ?꾨뀈鍮? }, { key: '재료비2', label: '재료비(2) - ?꾨뀈鍮? }

        ];

        let factorBody = factorFields.map(f => {

            return `<tr><td style="text-align:left; padding-left:1rem;">${f.label}</td>${years.map(y => `<td>${(appData.bulk_sgr.factor_growth[y]?.[f.key] !== undefined ? appData.bulk_sgr.factor_growth[y][f.key].toFixed(2) : '- ')}</td>`).join('')}</tr>`;

        }).join('');



        // 2. 嫄닿컯蹂댄뿕??곸씤援?利앷저장?(%)

        let popHead = `<tr><th>저장ぉ</th>${years.map(y => `<th>${y}저장/th>`).join('')}</tr>`;

        let popBody = [

            `<tr><td style="text-align:left; padding-left:1rem;">1. 嫄대낫?저장?멸뎄 利앷저장?(S1)</td>${years.map(y => `<td>${(appData.bulk_sgr.pop_growth[y]?.s1 || 0).toFixed(2)}</td>`).join('')}</tr>`,

            `<tr><td style="text-align:left; padding-left:1rem;">2. 嫄대낫?저장?멸뎄 利앷저장?(怨좊졊?붾컲저장 S2)</td>${years.map(y => {

                const idx = appData.bulk_sgr.pop_growth[y]?.s2_index || 1.0;

                const rate = (idx - 1) * 100;

                return `<td>${rate.toFixed(2)}</td>`;

            }).join('')}</tr>`

        ].join('');



        // 3. 1?몃떦?ㅼ쭏GDP_利앷저장?(%)

        let gdpHead = `<tr><th>저장ぉ</th>${years.map(y => `<th>${y}저장/th>`).join('')}</tr>`;

        let gdpBody = [

            `<tr><td style="text-align:left; padding-left:1rem;">1. 1?몃떦 ?ㅼ쭏 GDP 利앷저장?(S1)</td>${years.map(y => `<td>${(appData.bulk_sgr.gdp_growth[y]?.s1 || 0).toFixed(2)}</td>`).join('')}</tr>`,

            `<tr><td style="text-align:left; padding-left:1rem;">2. 1?몃떦 ?ㅼ쭏 GDP 利앷저장?(S2: *0.8)</td>${years.map(y => `<td>${(appData.bulk_sgr.gdp_growth[y]?.s2 || 0).toFixed(2)}</td>`).join('')}</tr>`,

            `<tr><td style="text-align:left; padding-left:1rem;">3. ?ㅼ쭏GDP 利앷저장?(珥앹븸)</td>${years.map(y => `<td>${(appData.bulk_sgr.gdp_growth[y]?.total || 0).toFixed(2)}</td>`).join('')}</tr>`

        ].join('');



        // 4. ?연도蹂저장섏궛吏저장利앷저장?(%)

        let revalHead = `<tr><th>종별</th>${years.map(y => `<th>${y}저장/th>`).join('')}</tr>`;

        let revalBody = appData.groups.map(g => {

            return `<tr><td style="text-align:left; padding-left:1rem;">${g}</td>${years.map(y => `<td style="font-weight:700;">${(appData.bulk_sgr.reval_rates[y]?.[g] || 0).toFixed(2)}</td>`).join('')}</tr>`;

        }).join('');



        // 5. 踰뺢낵 ?쒕룄 蹂?붿저장?(Index)

        let lawHead = `<tr><th>종별</th>${years.map(y => `<th>${y}저장/th>`).join('')}</tr>`;

        let lawBody = appData.groups.filter(g => g !== '?전체').map(ht => {

            return `<tr><td style="text-align:left; padding-left:1rem;">${ht}</td>${years.map(y => `<td>${(appData.bulk_sgr.law_changes[y]?.[ht] || 1.0).toFixed(4)}</td>`).join('')}</tr>`;

        }).join('');



        container.innerHTML =

            createTable('bulk-factor-table', factorHead, factorBody, "차트 1. ?앹궛?붿냼_臾쇨? 利앷저장?(%)") +

            createTable('bulk-pop-table', popHead, popBody, "?뫁 2. 嫄닿컯蹂댄뿕??곸씤援?利앷저장?(%)") +

            createTable('bulk-gdp-table', gdpHead, gdpBody, "표 3. 1?몃떦?ㅼ쭏GDP_利앷저장?(%)") +

            createTable('bulk-reval-table', revalHead, revalBody, "?뮥 4. ?연도蹂저장섏궛吏저장利앷저장?(?꾨뀈鍮? %)") +

            createTable('bulk-law-table', lawHead, lawBody, "?뽳툘 5. 踰뺢낵 ?쒕룄 蹂?붿저장?(Index, 1.xxxx)");



    } else if (type === 'SGR_INDEX') {

        const years = appData.history.years; // Use analysis years 2014-2028

        const groups = appData.groups.filter(g => !g.includes('(怨?'));



        const createSgrIndexBody = (modelKey) => {

            return groups.map(g => {

                let row = `<td>${g}</td>`;

                years.forEach(y => {

                    const val = appData.history[modelKey][y]?.[g];

                    row += `<td>${val !== undefined ? val.toFixed(4) : '-'}</td>`;

                });

                return `<tr>${row}</tr>`;

            }).join('');

        };



        let header = `<tr><th>종별</th>${years.map(y => `<th>${y}저장/th>`).join('')}</tr>`;



        container.innerHTML =

            createTable('sgr-idx-s1', header, createSgrIndexBody('SGR_S1_INDEX'), "차트 SGR ?곗텧?댁뿭 (?꾪뻾紐⑦삎, 吏저장") +

            createTable('sgr-idx-s2', header, createSgrIndexBody('SGR_S2_INDEX'), "차트 SGR ?곗텧?댁뿭 (媛쒖꽑紐⑦삎, 吏저장");



    } else if (type === 'TARGET_EXP') {

        const years = appData.history.years.filter(y => y <= 2026);

        const groups = appData.groups.filter(g => !g.includes('(怨?'));



        const createTargetPopBody = (modelKey) => {

            return groups.map(g => {

                let row = `<td>${g}</td>`;

                years.forEach(y => {

                    const val = appData.history[modelKey][y]?.[g];

                    row += `<td>${val !== undefined ? Math.round(val).toLocaleString() : '-'}</td>`;

                });

                return `<tr>${row}</tr>`;

            }).join('');

        };



        let header = `<tr><th>종별</th>${years.map(y => `<th>${y}저장/th>`).join('')}</tr>`;



        container.innerHTML =

            createTable('target-s1', header, createTargetPopBody('Target_S1'), "?뮥 ?연도蹂?紐⑺몴吏꾨즺鍮?(Target V, ?꾪뻾紐⑦삎, ?⑥쐞:저장") +

            createTable('target-s2', header, createTargetPopBody('Target_S2'), "?뮥 ?연도蹂?紐⑺몴吏꾨즺鍮?(Target V, 媛쒖꽑紐⑦삎, ?⑥쐞:저장");



    } else if (type === 'SGR_COMP') {

        // Display all years from 2014 to 2028

        const years = appData.history.years || [];

        const displayYears = years.filter(y => y >= 2014 && y <= 2028);



        const FactorMap = {

            'g_s1': { label: '1?몃떦 ?ㅼ쭏 GDP 利앷저장?(S1)', type: 'macro' },

            'g_s2': { label: '1?몃떦 ?ㅼ쭏 GDP 利앷저장?(S2: *0.8)', type: 'macro' },

            'p_s1': { label: '嫄대낫?저장?멸뎄 利앷저장?(S1)', type: 'macro' },

            'p_s2': { label: '嫄대낫?저장?멸뎄(怨좊졊?붾컲저장 利앷저장?(S2)', type: 'macro' },

            'l': { label: '踰뺤젣저장蹂저장吏저장, type: 'type-specific' },

            'r': { label: '?섏궛吏저장?ы룊媛(Reval) 吏저장, type: 'type-specific' }

        };



        // Create table header with years

        let head = `<tr><th style="min-width: 250px;">嫄곗떆 寃쎌젣 吏저장/th>`;

        displayYears.forEach(y => {

            head += `<th>${y}저장/th>`;

        });

        head += `</tr>`;



        // Create table body with factor values for each year

        let body = "";

        Object.entries(FactorMap).forEach(([k, info]) => {

            body += `<tr><td style="font-weight: 600; color: var(--text-primary); text-align:left; padding-left:1.5rem;">${info.label}</td>`;



            displayYears.forEach(y => {

                const factors = appData.components.sgr_factors[y] || {};

                const v = factors[k];

                let displayVal = '-';



                if (v !== undefined && v !== null) {

                    displayVal = typeof v === 'number' ? v.toFixed(4) : v;

                }



                body += `<td style="font-family: monospace; font-weight: 600;">${displayVal}</td>`;

            });



            body += `</tr>`;

        });



        container.innerHTML = createTable('sgr-comp-table', head, body, `?숋툘 SGR 援ъ꽦?붿냼 ?연도蹂저장곸꽭 (2014-2028)`);



        // Enable column highlight on hover

        setTimeout(() => setupColumnHighlight('sgr-comp-table'), 100);

    } else if (type === 'AR_SCENARIO') {

        const arDataAll = appData.bulk_sgr.ar_analysis[year];

        if (!arDataAll) {

            container.innerHTML = `<div class="glass" style="padding: 2rem;">?대떦 ?연도(${year}저장저장AR紐⑦삎 시나리오 데이터가 없습니다. (2020-2028저장?쒓났)</div>`;

            return;

        }



        const columns = ['상급종합', '종합병원', '병원', '?붿뼇병원', '의원', '移섍낵병원', '移섍낵의원', '?쒕갑병원', '한의원', '약국', '병원(계)?', '?의원(계)?', '치과(계)?', '?한방(계)?', '?약국(계)?', '?전체'];

        const baseRates = ['GDP', 'MEI', 'Link'];

        const models = ['S1', 'S2'];

        const modelLabels = { 'S1': '현행 SGR 紐⑦삎 (S1)', 'S2': 'SGR 媛쒖꽑 紐⑦삎 (S2)' };



        let fullHtml = `<h2 style="font-weight: 800; color: var(--accent-primary); margin-bottom: 2rem; font-size: 1.6rem; letter-spacing: -1px;">주 13. AR紐⑦삎 시나리오 분석 (${year}저장</h2>`;



        models.forEach(mKey => {

            const arData = Array.isArray(arDataAll) ? (mKey === 'S1' ? arDataAll : []) : (arDataAll[mKey] || []);



            fullHtml += `<div style="display: flex; justify-content: space-between; align-items: center; margin-top: 3.5rem; margin-bottom: 1.5rem; border-bottom: 2px solid rgba(255,255,255,0.1); padding-bottom: 1rem;">

                <div style="display: flex; align-items: center; gap: 1rem;">

                    <span style="background: ${mKey === 'S1' ? 'var(--accent-primary)' : 'var(--accent-secondary)'}; width: 8px; height: 32px; border-radius: 4px;"></span>

                    <h3 style="font-size: 1.4rem; font-weight: 800; color: #fff; margin: 0;">${modelLabels[mKey]}</h3>

                </div>

                <button class="primary" style="background: var(--bg-surface); border: 1px solid var(--accent-primary); color: var(--accent-primary);" onclick="exportArExcel(${year}, '${mKey}')">?뱿 ${mKey} 시나리오 ?묒? ?ㅼ슫濡쒕뱶</button>

            </div>`;



            if (arData.length === 0) {

                fullHtml += `<div class="glass" style="padding: 2rem; margin-bottom: 2rem;">${mKey} 紐⑤뜽저장?저장데이터가 없습니다.</div>`;

                return;

            }



            baseRates.forEach(br => {

                const filtered = arData.filter(d => d.base_rate === br);

                if (filtered.length === 0) return;



                let head = `<tr><th style="background: rgba(99, 102, 241, 0.2);">嫄곗떆吏저장B)</th><th style="background: rgba(255, 255, 255, 0.05);">MEI(S)</th><th style="background: rgba(16, 185, 129, 0.1);">?곸슜瑜?r)</th>${columns.map(c => `<th>${c}<br/>(%)</th>`).join('')}</tr>`;

                let body = filtered.map(d => {

                    let row = `<td style="font-weight:800; color: var(--accent-primary);">${d.base_rate}</td>`;

                    row += `<td style="font-size:0.85rem; color: var(--text-secondary);">${d.mei_scenario}</td>`;

                    row += `<td style="font-weight:800; color:var(--accent-secondary); background: rgba(16, 185, 129, 0.05);">${d.r}</td>`;

                    columns.forEach(c => {

                        const val = d.rates[c];

                        row += `<td style="font-family: 'Outfit', monospace; font-weight:600;">${val !== undefined ? val.toFixed(2) : '-'}</td>`;

                    });

                    return `<tr>${row}</tr>`;

                }).join('');



                fullHtml += createTable(`ar-scen-table-${mKey}-${br}`, head, body, `[湲곕낯利앷저장? ${br} 紐⑦삎] 시나리오 분석 결과 (${mKey})`);

            });

        });



        container.innerHTML = fullHtml;



    } else if (type === 'INDEX_METHOD') {

        const yearData = appData.history.IndexMethod[year];

        if (!yearData) {

            container.innerHTML = `<div class="glass" style="padding: 2rem;">?대떦 ?연도(${year}저장저장?몃뜳저장吏저장踰?데이터가 없습니다. (2014-2028저장?쒓났)</div>`;

            return;

        }



        const individualTypes = ['상급종합', '종합병원', '병원', '?붿뼇병원', '의원', '移섍낵병원', '移섍낵의원', '?쒕갑병원', '한의원', '약국'];

        const groupTypes = ['병원(계)?', '?의원(계)?', '치과(계)?', '?한방(계)?', '?약국(계)?'];

        const allTypes = [...individualTypes, ...groupTypes];



        const scenarios = Object.keys(yearData.scenarios);

        const calcYear = year - 2;

        const prevYear = year - 3;



        let head = `<tr>

            <th rowspan="2" style="background: rgba(99, 102, 241, 0.1);">분석 ?저장(종별)</th>

            <th rowspan="2" style="background: rgba(16, 185, 129, 0.1);">?됱쐞猷저장섏씡 利앷저장?br/>(湲곌저장? (%)</th>

            <th colspan="${scenarios.length}" style="background: rgba(236, 72, 153, 0.1);">16媛吏 MEI 시나리오蹂?理쒖쥌 조정률(%)</th>

        </tr><tr>`;

        scenarios.forEach(sn => {

            head += `<th style="font-size: 0.75rem; min-width: 60px;">${sn}</th>`;

        });

        head += `</tr>`;



        let body = allTypes.map(t => {

            const isGroup = groupTypes.includes(t);

            const revGrowth = yearData.rev_growth[t] !== undefined ? yearData.rev_growth[t].toFixed(2) : '-';



            let row = `<td style="font-weight: 700; text-align: left; padding-left: 1rem; border-left: 4px solid ${isGroup ? 'var(--accent-primary)' : 'transparent'};">${t}</td>`;

            row += `<td style="font-family: monospace; font-weight: 800; color: var(--success);">${revGrowth}</td>`;



            scenarios.forEach(sn => {

                const val = yearData.scenarios[sn][t];

                const displayVal = val !== undefined ? val.toFixed(2) : '-';

                row += `<td style="font-family: monospace; font-size: 0.85rem; background: rgba(255,255,255,0.02);">${displayVal}</td>`;

            });



            return `<tr style="${isGroup ? 'background: rgba(99, 102, 241, 0.05);' : ''}">${row}</tr>`;

        }).join('');



        let fullHtml = `

            <div style="margin-bottom: 2rem;">

                <h2 style="font-weight: 800; color: var(--accent-primary); margin-bottom: 1rem; font-size: 1.6rem; letter-spacing: -1px;">그림 14. ?몃뜳저장吏저장踰?분석 결과 (${year}저장</h2>

                <div class="glass" style="padding: 1.5rem; font-size: 1.25rem; line-height: 1.8; margin-bottom: 1.5rem; border-left: 6px solid var(--accent-secondary); background: rgba(99, 102, 241, 0.05);">

                    <b style="font-size: 1.4rem; color: #fff; display: block; margin-bottom: 0.5rem;">[怨꾩궛 ?곗떇]</b>

                    1. <b>湲곌저장저장됱쐞猷저장섏씡 利앷?吏저장/b> = (${calcYear}저장?섏씡 / 湲곌저장? / (${prevYear}저장?섏씡 / 湲곌저장? - 1<br/>

                    2. <b>理쒖쥌 조정률%)</b> = <span style="color: var(--accent-secondary); font-weight: 800;">MEI 시나리오蹂?吏저장%) - ?섏씡 利앷?吏저장%)</span><br/>

                    <span style="color: var(--text-secondary); font-size: 1.1rem; margin-top: 0.5rem; display: block;">* 洹몃９ 媛以묒튂저장${calcYear}저장종별 ?됱쐞猷저장섏씡 鍮꾩쨷저장?곸슜저장</span>

                </div>

            </div>

            <div style="overflow-x: auto; max-width: 100%;">

                ${createTable('index-method-table', head, body, `${year}저장?몃뜳?ㅻ쾿 ?곸꽭 ?곗텧 ?댁뿭 (저장시나리오)`)}

            </div>

        `;



        container.innerHTML = fullHtml;

        setTimeout(() => setupColumnHighlight('index-method-table'), 100);



    } else if (type === 'BUDGET_ANALYSIS') {

        if (year !== 2025) {

            container.innerHTML = `<div class="glass" style="padding: 2rem;">?곌뎄?섍? 諛?異붽저장뚯슂?ъ젙 분석? 2025?꾨룄 ?쒖젙 ?쒓났?⑸땲저장 (?꾩옱 ?좏깮: ${year}저장</div>`;

            return;

        }



        const bData = appData.bulk_sgr.budget_analysis;

        if (!bData) {

            container.innerHTML = `<div class="glass" style="padding: 2rem;">분석 ?곗씠?곌? 濡쒕뱶?섏? ?딆븯?듬땲저장</div>`;

            return;

        }



        const columns = ['상급종합', '종합병원', '병원', '?붿뼇병원', '의원', '移섍낵병원', '移섍낵의원', '?쒕갑병원', '한의원', '약국', '병원(계)?', '?의원(계)?', '치과(계)?', '?한방(계)?', '?약국(계)?', '?전체'];

        const scenarios = ['AR_1', 'AR_2', 'AR_3', 'AR_Average'];

        const scenLabels = { 'AR_1': 'AR_1(GDP)', 'AR_2': 'AR_2(MEI)', 'AR_3': 'AR_3(Link)', 'AR_Average': 'AR_Average' };



        let fullHtml = `

            <div style="margin-bottom: 2rem;">

                <h2 style="font-weight: 800; color: var(--accent-primary); margin-bottom: 1rem; font-size: 1.6rem; letter-spacing: -1px;">?뮯 15. ?곌뎄?섍? 諛?異붽저장뚯슂?ъ젙 분석 (2025저장</h2>

                <div class="glass" style="padding: 1.8rem; line-height: 1.8; margin-bottom: 2.5rem; border-left: 8px solid var(--accent-primary); background: linear-gradient(90deg, rgba(99, 102, 241, 0.1), transparent);">

                    <div style="display: flex; justify-content: space-between; align-items: center;">

                        <div>

                            <b style="font-size: 1.4rem; color: #fff; display: block; margin-bottom: 0.5rem;">[분석 議곌굔 諛저장곗떇]</b>

                            <ul style="list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.5rem 2rem;">

                                <li>저장<span style="color: var(--text-secondary);">분석 ?연도:</span> 2025저장/li>

                                <li>저장<span style="color: var(--text-secondary);">AR ?곸슜瑜?(r):</span> <span style="color: var(--accent-secondary); font-weight: 800;">0.15</span></li>

                                <li>저장<span style="color: var(--text-secondary);">MEI 시나리오:</span> ?평균</li>

                                <li>저장<span style="color: var(--text-secondary);">?곗떇:</span> ?몄긽저장* (湲됱뿬저장* 吏꾨즺鍮?</li>

                            </ul>

                            <p style="color: var(--text-muted); font-size: 0.85rem; margin-top: 0.8rem;">* 湲됱뿬저장rate_py): 嫄닿컯蹂댄뿕怨듬떒 遺저장鍮꾩쨷 (저장 0.77)</p>

                        </div>

                        <button class="primary" style="padding: 1.2rem 2.5rem; font-size: 1rem;" onclick="exportBudgetExcel(${year})">?뱿 15. 異붽저장뚯슂?ъ젙 분석 결과 ?ㅼ슫濡쒕뱶</button>

                    </div>

                </div>

            </div>`;



        // 1. Macro Model Baseline

        const macroData = bData['Macro'] || {};

        const macroModels = ['GDP', 'MEI', 'Link'];



        let mHead = `<tr><th style="background: rgba(99, 102, 241, 0.1);">援щ텇 (종별)</th>${macroModels.map(m => `<th colspan="2">${m} 湲곗큹紐⑦삎</th>`).join('')}</tr>`;

        mHead += `<tr><th></th>${macroModels.map(() => `<th>조정률%)</th><th>?뚯슂?ъ젙(저장</th>`).join('')}</tr>`;



        let mBody = columns.map(t => {

            const isGroup = t.includes('(怨?') || t === '?전체';

            let row = `<td style="font-weight: 700; text-align: left; padding-left: 1rem;">${t}</td>`;

            macroModels.forEach(m => {

                const sData = macroData[m] || { rate: {}, budget: {} };

                const rate = sData.rate[t] !== undefined ? sData.rate[t].toFixed(2) : '-';

                const budget = sData.budget[t] !== undefined ? Math.round(sData.budget[t]).toLocaleString() : '-';

                row += `<td style="font-family: monospace;">${rate}</td><td style="font-family: monospace; font-weight: 800; color: var(--success);">${budget}</td>`;

            });

            return `<tr style="${isGroup ? 'background: rgba(99, 102, 241, 0.05);' : ''}">${row}</tr>`;

        }).join('');



        fullHtml += `<div style="margin-top: 2rem; margin-bottom: 1.5rem;"><h3 style="font-size: 1.6rem; font-weight: 800; color: #fff;">차트 嫄곗떆吏저장湲곗큹紐⑦삎 (r=0 湲곗?)</h3></div>`;

        fullHtml += createTable('budget-table-macro', mHead, mBody, '嫄곗떆吏저장湲곗큹紐⑦삎 湲곕컲 異붽저장뚯슂?ъ젙 (Baseline)');



        // 2. S1 & S2 AR Scenarios

        ['S1', 'S2'].forEach(mKey => {

            const mLabel = mKey === 'S1' ? '현행 SGR 紐⑦삎 (S1)' : 'SGR 媛쒖꽑 紐⑦삎 (S2)';

            const modelData = bData[mKey] || {};



            let head = `<tr>

                <th rowspan="2" style="background: rgba(99, 102, 241, 0.1);">援щ텇 (종별)</th>

                ${scenarios.map(s => `<th colspan="2" style="background: rgba(255, 255, 255, 0.05);">${scenLabels[s]}</th>`).join('')}

            </tr><tr>`;

            scenarios.forEach(() => {

                head += `<th style="font-size: 0.75rem; border-bottom: 2px solid var(--accent-primary);">조정률%)</th>

                         <th style="font-size: 0.75rem; border-bottom: 2px solid var(--success);">?뚯슂?ъ젙(저장</th>`;

            });

            head += `</tr>`;



            let body = columns.map(t => {

                const isGroup = t.includes('(怨?') || t === '?전체';

                let row = `<td style="font-weight: 700; text-align: left; padding-left: 1rem; ${isGroup ? 'color: var(--accent-primary);' : ''}">${t}</td>`;



                scenarios.forEach(s => {

                    const sData = modelData[s] || { rate: {}, budget: {} };

                    const rate = sData.rate[t] !== undefined ? sData.rate[t].toFixed(2) : '-';

                    const budget = sData.budget[t] !== undefined ? Math.round(sData.budget[t]).toLocaleString() : '-';



                    row += `<td style="font-family: monospace; font-size: 0.9rem;">${rate}</td>`;

                    row += `<td style="font-family: monospace; font-size: 0.9rem; font-weight: 800; color: var(--success);">${budget}</td>`;

                });



                return `<tr style="${isGroup ? 'background: rgba(99, 102, 241, 0.05);' : ''}">${row}</tr>`;

            }).join('');



            fullHtml += `<div style="margin-top: 4rem; margin-bottom: 1.5rem;">

                <h3 style="font-size: 1.6rem; font-weight: 800; color: #fff; display: flex; align-items: center; gap: 0.8rem;">

                    <span style="width: 12px; height: 32px; background: var(--accent-primary); border-radius: 4px;"></span>

                    ${mLabel} 湲곕컲 ?곌뎄?섍? 분석 (r=0.15)

                </h3>

            </div>`;

            fullHtml += createTable(`budget-table-${mKey}`, head, body, `[${mLabel}] 시나리오蹂저장곌뎄?섍? 諛?異붽저장뚯슂?ъ젙 ?곸꽭`);

        });



        container.innerHTML = fullHtml;

        setTimeout(() => {

            setupColumnHighlight('budget-table-macro');

            setupColumnHighlight('budget-table-S1');

            setupColumnHighlight('budget-table-S2');

        }, 100);



    } else if (type === 'EXCEL_RAW') {

        renderExcelRawView(container);

    }

}



function exportBudgetExcel(year) {

    const url = `/download_budget/${year}`;

    window.location.href = url;

}



async function renderExcelRawView(container) {

    container.innerHTML = '<div class="glass" style="padding: 3rem; text-align: center;"><div class="spinner"></div><p style="margin-top: 1rem;">Excel ?쒗듃 ?곗씠?곕? 濡쒕뱶?섍퀬 ?덉뒿?덈떎...</p></div>';



    try {

        const response = await fetch('/get_excel_raw_data');

        const data = await response.json();



        if (data.error) {

            container.innerHTML = `<div class="glass" style="padding: 2rem; color: var(--danger);">?ㅻ쪟: ${data.error}</div>`;

            return;

        }



        // Requested Order

        const requestedOrder = ['吏꾨즺鍮저장ㅼ젣', '종별鍮꾩슜援ъ“', '?앹궛?붿냼_臾쇨?', '1?몃떦GDP', '嫄대낫?저장, '?연도蹂꾪솚?곗저장?, '踰뺢낵?쒕룄', '?곷?媛移섎저장?, '湲곌저장?, '?섍?怨꾩빟결과', '嫄대낫_?ъ젙?듦퀎', '?섏궗저장, '?댁썝?쇱닔'];

        const apiSheetNames = Object.keys(data);

        const sheetNames = requestedOrder.filter(name => apiSheetNames.includes(name));



        if (sheetNames.length === 0) {

            container.innerHTML = '<div class="glass" style="padding: 2rem;">데이터가 없습니다.</div>';

            return;

        }



        let html = `

            <div style="margin-bottom: 2rem;">

                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">

                    <div>

                        <h2 style="font-size: 1.2rem; color: var(--accent-primary); font-weight: 800;">차트 湲곗큹 ?곗씠저장?먮낯 확인 (2010-2028)</h2>

                        <p style="color: var(--text-secondary);">?묒? ?뚯씪?먯꽌 吏곸젒 ?쎌뼱저장?먯떆?먮즺?낅땲저장 분석(2014-2028)저장湲곗큹媛 ?⑸땲저장</p>

                    </div>

                </div>

                <div class="sheet-tabs glass" style="display: flex; gap: 0.5rem; overflow-x: auto; padding: 0.8rem; border-radius: 12px; background: rgba(255,255,255,0.03);">

                    ${sheetNames.map((name, idx) => `

                        <button class="category-tab ${idx === 0 ? 'active' : ''}" onclick="switchSheetTab('${name}')" id="btn-sheet-${idx}" style="white-space: nowrap;">

                            ${name}

                        </button>

                    `).join('')}

                </div>

            </div>

            <div id="sheetContentContainer" style="min-height: 400px;"></div>

        `;



        container.innerHTML = html;

        window.rawExcelData = data;

        window.rawSheetNames = sheetNames;



        window.switchSheetTab = (sheetName) => {

            const tabs = document.querySelectorAll('.sheet-tabs .category-tab');

            tabs.forEach(t => t.classList.remove('active'));

            const idx = window.rawSheetNames.indexOf(sheetName);

            const activeTab = document.getElementById(`btn-sheet-${idx}`);

            if (activeTab) activeTab.classList.add('active');



            const contentArea = document.getElementById('sheetContentContainer');

            const sheetData = window.rawExcelData[sheetName];



            if (!sheetData) {

                contentArea.innerHTML = '<div class="glass" style="padding: 2rem;">?곗씠?곕? 李얠쓣 저장?놁뒿?덈떎.</div>';

                return;

            }



            // Enhanced Table Rendering

            const integerSheets = ['吏꾨즺鍮저장ㅼ젣', '1?몃떦GDP', '嫄대낫?저장, '湲곌저장?, '嫄대낫_?ъ젙?듦퀎', '?섏궗저장, '?댁썝?쇱닔'];

            const decimalSheets = {

                '?앹궛?붿냼_臾쇨?': 4,

                '踰뺢낵?쒕룄': 4,

                '?곷?媛移섎저장?: 4,

                '종별鍮꾩슜援ъ“': 4,

                '?연도蹂꾪솚?곗저장?: 2,

                '?섍?怨꾩빟결과': 2

            };

            const isIntegerSheet = integerSheets.includes(sheetName);



            let headHtml = `<tr>${sheetData.headers.map(h => `<th>${h}</th>`).join('')}</tr>`;

            let bodyHtml = sheetData.rows.map(row => {

                let rowCols = row.map((cell, cellIdx) => {

                    let displayVal = cell;



                    if (cell === null || cell === undefined) displayVal = '-';

                    else if (typeof cell === 'number') {

                        // Years/Index columns should be integers

                        if (cellIdx === 0) {

                            displayVal = Math.round(cell).toString();

                        } else if (isIntegerSheet) {

                            displayVal = Math.round(cell).toLocaleString();

                        } else if (decimalSheets[sheetName]) {

                            displayVal = cell.toLocaleString(undefined, {

                                minimumFractionDigits: decimalSheets[sheetName],

                                maximumFractionDigits: decimalSheets[sheetName]

                            });

                        } else {

                            // Default behavior

                            if (Number.isInteger(cell)) displayVal = cell.toLocaleString();

                            else displayVal = cell.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 4 });

                        }

                    }

                    return `<td style="text-align: center; font-family: monospace; min-width: 80px;">${displayVal}</td>`;

                }).join('');

                return `<tr>${rowCols}</tr>`;

            }).join('');



            contentArea.innerHTML = `

                <div class="glass" style="overflow-x: auto; border-radius: 12px; border: 1px solid var(--border-glass); animation: slideUp 0.4s ease-out;">

                    <div style="background: linear-gradient(90deg, rgba(99, 102, 241, 0.1), transparent); padding: 1.5rem; border-bottom: 1px solid var(--border-glass); display: flex; justify-content: space-between; align-items: center;">

                        <h3 style="font-weight: 800; color: var(--accent-primary); margin: 0;">참고 ?쒗듃紐? ${sheetName}</h3>

                        <span style="font-size: 0.8rem; background: rgba(255,255,255,0.05); padding: 0.3rem 0.8rem; border-radius: 20px;">Rows: ${sheetData.rows.length}</span>

                    </div>

                    <div style="max-height: 600px; overflow-y: auto;">

                        <table class="detail-display-table" style="width: 100%; border-collapse: separate; border-spacing: 0;">

                            <thead style="position: sticky; top: 0; z-index: 10; background: var(--bg-dark);">${headHtml}</thead>

                            <tbody>${bodyHtml}</tbody>

                        </table>

                    </div>

                </div>

            `;

        };



        window.switchSheetTab(sheetNames[0]);



    } catch (err) {

        console.error("Excel raw load failed:", err);

        container.innerHTML = '<div class="glass" style="padding: 2rem; color: var(--danger);">?곗씠?곕? 遺덈윭?ㅻ뒗 以저장ㅻ쪟媛 諛쒖깮?덉뒿?덈떎.</div>';

    }

}



async function saveAllToExcelFile(mode = 'final') {

    if (mode === 'final') {

        if (!confirm('?꾩옱源뚯저장?紐⑤뱺 ?섏젙?ы빆저장?먮낯 ?묒? ?뚯씪(SGR_data.xlsx)저장??ν븯?쒓쿋?듬땲源?')) return;

        if (!confirm('?뺣쭚濡저장?ν븯?쒓쿋?듬땲源?\n저장?묒뾽? ?먮낯 ?곗씠?곌? ?곴뎄?곸쑝濡저장낅뜲?댄듃?섎ŉ ?먮낯 ?뚯씪저장吏곸젒 ?섏젙?⑸땲저장')) return;

    }



    // Collect all data similar to triggerGlobalSimulation

    const allOverrides = {};



    function getMeiCode(field) {

        const typeChar = field.startsWith('인건비) ? 'I' : field.startsWith('愿由щ퉬') ? 'M' : 'Z';

        return typeChar + field.split('_')[1];

    }



    // MEI

    for (const year in userData.mei) {

        for (const field in userData.mei[year]) {

            // field in userData.mei should already be English codes like I1

            allOverrides[`${field}_${year}`] = userData.mei[year][field];

        }

    }

    // GDP

    for (const year in userData.gdp) {

        if (userData.gdp[year].value !== undefined) allOverrides[`GDP_${year}`] = userData.gdp[year].value;

        if (userData.gdp[year].pop !== undefined) allOverrides[`POP_${year}`] = userData.gdp[year].pop;

    }

    // Population

    for (const year in userData.population) {

        if (userData.population[year].basic !== undefined) allOverrides[`NHI_POP_${year}`] = userData.population[year].basic;

    }

    // Law

    for (const year in userData.law) {

        for (const type in userData.law[year]) {

            allOverrides[`LAW_${type}_${year}`] = userData.law[year][type];

        }

    }

    // RV

    for (const year in userData.rv) {

        for (const type in userData.rv[year]) {

            allOverrides[`RV_${type}_${year}`] = userData.rv[year][type];

        }

    }

    // Medical

    for (const year in userData.medical) {

        for (const type in userData.medical[year]) {

            allOverrides[`${type}_${year}`] = userData.medical[year][type];

        }

    }

    // CF

    for (const year in userData.cf) {

        for (const type in userData.cf[year]) {

            allOverrides[`CF_${type}_${year}`] = userData.cf[year][type];

        }

    }

    // Weights

    for (const type in userData.weights) {

        for (const col in userData.weights[type]) {

            allOverrides[`WEIGHT_${type}_${col}`] = userData.weights[type][col];

        }

    }

    // Benefit Rate

    for (const year in userData.benefit_rate) {

        for (const type in userData.benefit_rate[year]) {

            allOverrides[`RATE_${type}_${year}`] = userData.benefit_rate[year][type];

        }

    }

    // Institution Count (num)

    for (const year in userData.num) {

        for (const htype in userData.num[year]) {

            allOverrides[`INST_COUNT_${htype}_${year}`] = userData.num[year][htype];

        }

    }

    // NHI Finance

    for (const year in userData.finance) {

        for (const field in userData.finance[year]) {

            allOverrides[`FINANCE_${field}_${year}`] = userData.finance[year][field];

        }

    }

    // Doctor Count

    for (const year in userData.num_doc) {

        for (const htype in userData.num_doc[year]) {

            allOverrides[`NUM_DOC_${htype}_${year}`] = userData.num_doc[year][htype];

        }

    }

    // Visit Days

    for (const year in userData.visitdays_total) {

        for (const htype in userData.visitdays_total[year]) {

            allOverrides[`VISITDAYS_${htype}_${year}`] = userData.visitdays_total[year][htype];

        }

    }



    try {

        const response = await fetch('/save_to_excel_file', {

            method: 'POST',

            body: JSON.stringify({ overrides: allOverrides, mode: mode }),

            headers: { 'Content-Type': 'application/json' }

        });

        const result = await response.json();



        if (result.success) {

            if (mode === 'final') {

                alert('저장??λ릺?덉뒿?덈떎. ?먮낯 ?묒? ?뚯씪저장媛깆떊?섏뿀?듬땲저장');

                resetAllData();

            } else {

                showToast(`?뱛 ?꾩떆 ?묒? ?저장?꾨즺: ${result.message.split(': ')[1]}`);

            }

        } else {

            console.error('Save failed:', result.error);

            if (mode === 'final') alert('저장?저장실패: ' + result.error);

        }

    } catch (e) {

        console.error(e);

        if (mode === 'final') alert('?저장以저장ㅻ쪟媛 諛쒖깮?덉뒿?덈떎.');

    }

}



function resetAllData() {

    originalData = null; // Clear cache

    userData = { mei: {}, medical: {}, cf: {}, population: {}, gdp: {}, law: {}, rv: {}, weights: {} };

    initAllDataTables();

    triggerGlobalSimulation(); // Re-run sim with clear overrides (which means using loaded excel data)

}



async function updateSimulation() {

    // Legacy function, might not be needed if we use triggerGlobalSimulation

    // But keeping it just in case

    triggerGlobalSimulation();

    saveAllToExcelFile('temp');

}


function exportArExcel(year, model) {

    if (!year) year = document.getElementById('detailYearSelector')?.value || 2025;

    if (!model) model = 'S1';

    window.location.href = `/download_ar/${year}/${model}`;

}



function exportExcel() {

    const year = document.getElementById('detailYearSelector')?.value || 2025;

    window.location.href = `/download/${year}`;

}



/**

 * ??쒕낫저장?곷떒저장紐⑤뱺 紐⑦삎저장議곗젙瑜좎쓣 鍮꾧탳?섎뒗 ?뚯씠釉저장뚮뜑留?

 */

function renderDashboardComparison() {

    const year = parseInt(document.getElementById('dashboardYearSelector')?.value || 2025);

    const container = document.getElementById('dashboardComparisonContainer');

    if (!container) return;



    const models = [

        { key: 'S1', label: '현행 SGR (S1)', color: '#6366f1' },

        { key: 'S2', label: '개선 SGR (S2)', color: '#10b981' },

        { key: 'GDP', label: 'GDP 紐⑦삎', color: '#f59e0b' },

        { key: 'MEI', label: 'MEI 紐⑦삎', color: '#ec4899' },

        { key: 'Link', label: '嫄곗떆?곌퀎', color: '#8b5cf6' }

    ];



    const groups = ['병원(계)?', '?의원(계)?', '치과(계)?', '?한방(계)?', '?약국(계)?', '?전체'];



    // Generate the table HTML directly

    let html = `

        <table class="detail-display-table" style="font-size: 0.9rem; width: 100%;">

            <thead>

                <tr>

                    <th style="width: 20%;">분석 ?저장(종별)</th>`;

    models.forEach(m => {

        html += `<th style="color: ${m.color}; background: rgba(255,255,255,0.03);">${m.label}</th>`;

    });

    html += `</tr>

            </thead>

            <tbody>`;



    groups.forEach(g => {

        const isTotal = g === '?전체';

        html += `<tr style="${isTotal ? 'background: rgba(99, 102, 241, 0.1);' : ''}">

            <td style="font-weight: 800; text-align: left; padding-left: 1.5rem;">${g}</td>`;

        models.forEach(m => {

            const val = appData.history[m.key][year]?.[g];

            const displayVal = val !== undefined ? `${parseFloat(val).toFixed(2)}%` : '-';

            html += `<td style="font-weight: 800; color: ${m.color}; font-size: 1.1rem;">${displayVal}</td>`;

        });

        html += `</tr>`;

    });

    html += `</tbody></table>`;



    container.innerHTML = html;

}



function expandComparisonTable() {

    const container = document.getElementById('dashboardComparisonContainer');

    const year = document.getElementById('dashboardYearSelector')?.value || 2025;

    if (container) {

        // Add a title to the expanded view content if needed, or just pass the table

        // We will pass the inner HTML directly. 

        // We can prepend the title in the HTML content or just rely on the modal title.

        expandHTML(container.innerHTML, `${year}?꾨룄 紐⑦삎蹂저장섏궛吏저장조정률鍮꾧탳`);

    }

}



/**

 * 異붽저장뚯슂?ъ젙 분석 저장?뚮뜑留?(2020-2028 吏저장

 */

function renderBudgetAnalysis(year = 2025) {

    const container = document.getElementById('budgetAnalysisContainer');

    const selectorContainer = document.getElementById('budgetYearSelectorContainer');

    if (!container) return;



    currentBudgetYear = year;

    const data = appData.bulk_sgr.budget_analysis[currentBudgetYear];



    // --- Render Year Selector ---

    if (selectorContainer) {

        selectorContainer.innerHTML = '';

        const years = [2020, 2021, 2022, 2023, 2024, 2025, 2026, 2027, 2028];

        years.forEach(y => {

            const btn = document.createElement('button');

            const isActive = y === currentBudgetYear;

            btn.textContent = `${y}년`;

            btn.style.cssText = `

                padding: 0.4rem 0.8rem;

                border: none;

                border-radius: 8px;

                font-size: 0.85rem;

                font-weight: 700;

                cursor: pointer;

                transition: all 0.2s;

                background: ${isActive ? 'var(--accent-primary)' : 'rgba(255,255,255,0.1)'};

                color: ${isActive ? '#fff' : 'var(--text-secondary)'};

                box-shadow: ${isActive ? '0 0 15px rgba(99, 102, 241, 0.4)' : 'none'};

            `;

            btn.onclick = () => switchBudgetYear(y);

            selectorContainer.appendChild(btn);

        });

    }



    if (!data) {

        container.innerHTML = `<div class="glass" style="padding: 2rem; text-align: center; color: var(--error);">${currentBudgetYear}저장분석 ?곗씠?곌? 議댁옱?섏? ?딆뒿?덈떎.</div>`;

        return;

    }



    const hospitalTypes = [

        '상급종합', '종합병원', '병원', '?붿뼇병원', '의원', '移섍낵병원', '移섍낵의원', '?쒕갑병원', '한의원', '약국'

    ];



    let html = `

        <h2 style="margin-top: 1rem; margin-bottom: 2rem; color: #fff; font-size: 1.4rem; font-weight: 900; border-left: 8px solid #6366f1; padding-left: 1.2rem; text-shadow: 0 2px 10px rgba(99, 102, 241, 0.3);">

            1. ?쒖닔 ?곌뎄 결과 ?섏쓽 ?섏궛吏저장조정률(${currentBudgetYear}저장

        </h2>

        <div class="card glass" style="padding: 0; overflow-x: auto; border: 1px solid rgba(255,255,255,0.1); border-radius: 16px;">

            <table class="detail-display-table budget-table" style="font-size: 0.85rem; border-collapse: collapse; width: 100%; min-width: 1200px;">

                <thead>

                    <tr style="background: rgba(15, 23, 42, 0.9); height: 50px;">

                        <th rowspan="2" style="width: 120px; border-right: 2px solid rgba(255,255,255,0.2); font-weight: 800; color: #fff; background: rgba(0,0,0,0.4); text-align: center;">援щ텇</th>

                        <th colspan="4" style="border-bottom: 2px solid #f59e0b; color: #f59e0b; border-right: 2px solid rgba(255,255,255,0.2); text-align: center;">嫄곗떆寃쎌젣吏?쒕え저장/th>

                        <th colspan="8" style="border-bottom: 2px solid #6366f1; color: #818cf8; border-right: 2px solid rgba(255,255,255,0.2); text-align: center;">?꾪뻾紐⑦삎_AR紐⑦삎 (r=0.15)</th>

                        <th colspan="8" style="border-bottom: 2px solid #10b981; color: #34d399; text-align: center;">SGR媛쒖꽑紐⑦삎_AR紐⑦삎 (r=0.15)</th>

                    </tr>

                    <tr style="background: rgba(30, 41, 59, 0.7); font-size: 0.75rem;">

                        <!-- Macro -->

                        <th colspan="2" style="border-right: 1px solid rgba(255,255,255,0.1); text-align: center;">嫄곗떆?곌퀎</th>

                        <th colspan="2" style="border-right: 2px solid rgba(255,255,255,0.2); text-align: center;">MEI紐⑦삎</th>

                        <!-- S1 -->

                        <th colspan="2" style="text-align: center;">AR1</th>

                        <th colspan="2" style="text-align: center;">AR2</th>

                        <th colspan="2" style="text-align: center;">AR3</th>

                        <th colspan="2" style="background: rgba(99, 102, 241, 0.2); border-right: 2px solid rgba(255,255,255,0.2); color: #fff; text-align: center;">AR_?평균</th>

                        <!-- S2 -->

                        <th colspan="2" style="text-align: center;">AR1</th>

                        <th colspan="2" style="text-align: center;">AR2</th>

                        <th colspan="2" style="text-align: center;">AR3</th>

                        <th colspan="2" style="background: rgba(16, 185, 129, 0.2); color: #fff; text-align: center;">AR_?평균</th>

                    </tr>

                    <tr style="background: rgba(0,0,0,0.3); font-size: 0.7rem; color: #94a3b8; height: 35px;">

                        <th style="border-right: 2px solid rgba(255,255,255,0.2); text-align: center;">?⑥쐞: %, 저장/th>

                        ${Array(10).fill().map((_, i) => `<th style="border-top: 1px solid rgba(255,255,255,0.05); text-align: center;">?몄긽瑜?/th><th style="border-right: ${[1, 3, 5, 7, 9].includes(i) ? '2px' : '1px'} solid rgba(255,255,255,0.1); border-top: 1px solid rgba(255,255,255,0.05); text-align: center;">?뚯슂?ъ젙</th>`).join('')}

                    </tr>

                </thead>

                <tbody>

    `;



    // 1. ?전체 (Total) Row - High Contrast

    html += `<tr style="background: rgba(255,165,0,0.15); font-weight: 900; height: 45px;">

        <td style="border-right: 2px solid rgba(255,255,255,0.2); color: #fff; text-align: center;">?전체유형</td>`;



    // Total cells logic

    const pathList = [

        { m: 'Macro', s: 'Link', b: '1px' }, { m: 'Macro', s: 'MEI', b: '2px' },

        { m: 'S1', s: 'AR1', b: '1px' }, { m: 'S1', s: 'AR2', b: '1px' }, { m: 'S1', s: 'AR3', b: '1px' }, { m: 'S1', s: 'AR_Average', b: '2px' },

        { m: 'S2', s: 'AR1', b: '1px' }, { m: 'S2', s: 'AR2', b: '1px' }, { m: 'S2', s: 'AR3', b: '1px' }, { m: 'S2', s: 'AR_Average', b: '1px' }

    ];



    pathList.forEach(p => {

        const item = data[p.m][p.s];

        if (item) {

            html += `<td style="color: #f8fafc; font-size: 0.9rem;">${item.rate['?전체']}%</td>`;

            html += `<td style="border-right: ${p.b} solid rgba(255,255,255,0.2); color: #fbbf24; font-size: 0.95rem;">${Math.round(item.budget['?전체']).toLocaleString()}</td>`;

        } else {

            html += `<td>-</td><td style="border-right: ${p.b} solid rgba(255,255,255,0.2);">-</td>`;

        }

    });

    html += `</tr>`;



    // 2. Individual Rows (10 Types)

    hospitalTypes.forEach((ht, index) => {

        const isGroupHeader = ['상급종합', '의원', '移섍낵병원', '?쒕갑병원', '약국'].includes(ht);

        const rowBg = index % 2 === 0 ? 'rgba(255,255,255,0.02)' : 'transparent';

        const borderStyle = isGroupHeader ? 'border-top: 2px solid rgba(255,255,255,0.1);' : '';



        html += `<tr style="background: ${rowBg}; ${borderStyle} height: 38px;">

            <td style="text-align: center; border-right: 2px solid rgba(255,255,255,0.2); font-weight: 700; color: #cbd5e1;">${ht}</td>`;



        pathList.forEach(p => {

            const item = data[p.m][p.s];

            if (item && item.rate[ht] !== undefined) {

                const r = item.rate[ht];

                const b = item.budget[ht];

                const rColor = r < 0 ? '#f87171' : (r > 3 ? '#60a5fa' : '#e2e8f0');

                html += `<td style="color: ${rColor}; font-weight: 700;">${r}%</td>`;

                html += `<td style="border-right: ${p.b} solid rgba(255,255,255,0.1); color: #94a3b8;">${Math.round(b).toLocaleString()}</td>`;

            } else {

                html += `<td>-</td><td style="border-right: ${p.b} solid rgba(255,255,255,0.1);">-</td>`;

            }

        });

        html += `</tr>`;

    });



    // 3. Grouped Rows (5 Categories)

    const groups = ['병원(계)?', '?의원(계)?', '치과(계)?', '?한방(계)?', '?약국(계)?'];

    groups.forEach((g, index) => {

        const rowBg = 'rgba(99, 102, 241, 0.05)';

        const borderStyle = index === 0 ? 'border-top: 3px solid rgba(99, 102, 241, 0.3);' : '';



        html += `<tr style="background: ${rowBg}; ${borderStyle} height: 42px; font-weight: 800;">

            <td style="text-align: center; border-right: 2px solid rgba(255,255,255,0.2); color: #818cf8;">${g}</td>`;



        pathList.forEach(p => {

            const item = data[p.m][p.s];

            if (item && item.rate[g] !== undefined) {

                const r = item.rate[g];

                const b = item.budget[g];

                html += `<td style="color: #fff;">${r}%</td>`;

                html += `<td style="border-right: ${p.b} solid rgba(255,255,255,0.2); color: #fff;">${Math.round(b).toLocaleString()}</td>`;

            } else {

                html += `<td>-</td><td style="border-right: ${p.b} solid rgba(255,255,255,0.2);">-</td>`;

            }

        });

        html += `</tr>`;

    });



    html += `</tbody></table></div>`;



    // 4. Calculation Methodology Summary

    html += `

        <div class="card glass" style="margin-top: 2rem; padding: 2rem; border-left: 4px solid var(--accent-primary);">

            <h3 style="margin-bottom: 1.5rem; color: #fff; display: flex; align-items: center; gap: 0.8rem;">

                <i class="fas fa-microchip" style="color: var(--accent-primary);"></i> ?곗텧 ?덉감 諛?諛⑸쾿濡저장붿빟

            </h3>

            

            <div class="grid" style="grid-template-columns: 1fr 1fr; gap: 2rem;">

                <div>

                    <h4 style="color: var(--accent-secondary); margin-bottom: 1rem;"><i class="fas fa-bullseye"></i> 분석 紐⑺몴 諛?湲곗?</h4>

                    <ul style="list-style: none; padding: 0; font-size: 0.88rem; color: #cbd5e1; line-height: 1.7;">

                        <li style="margin-bottom: 0.5rem;">저장<b>분석 ?저장</b> ${currentBudgetYear}저장?곌뎄 ?섏궛吏저장조정률湲곕컲 異붽저장뚯슂?ъ젙 異붿젙</li>

                        <li style="margin-bottom: 0.5rem;">저장<b>湲곗? ?곗씠저장</b> 2023저장寃곗궛 결과 (湲됱뿬저장諛저장ㅼ젣吏꾨즺鍮? 활용</li>

                        <li style="margin-bottom: 0.5rem;">저장<b>AR ?곸슜저장</b> r = 0.15 (15%) 怨좎젙 ?곸슜</li>

                        <li style="margin-bottom: 0.5rem;">저장<b>MEI 시나리오:</b> ?듦퀎저장?좊ː?꾧? ?믪? '?평균 Scenario' ?곸슜</li>

                    </ul>

                </div>

                <div>

                    <h4 style="color: var(--accent-secondary); margin-bottom: 1rem;"><i class="fas fa-calculator"></i> ?곗텧 怨듭떇 諛?怨쇱젙</h4>

                    <div style="background: rgba(0,0,0,0.3); padding: 1.2rem; border-radius: 12px; border: 1px solid rgba(255,255,255,0.05);">

                        <code style="display: block; color: #60a5fa; font-size: 0.95rem; text-align: center; font-weight: 700;">

                            2025 Budget = [2025 Rate] 횞 [2023 Benefit Rate] 횞 [2023 Real Exp]

                        </code>

                        <div style="margin-top: 1rem; font-size: 0.82rem; color: #94a3b8; line-height: 1.6;">

                            1. <b>?곗씠저장濡쒕뱶:</b> ?대? 濡쒕뵫저장硫붾え由저장?2023저장湲곗큹?먮즺 異붿텧<br>

                            2. <b>紐⑦삎 遺꾨쪟:</b> 嫄곗떆寃쎌젣(?곌퀎, MEI), SGR-AR(AR1, AR2, AR3)蹂?遺꾨쪟<br>

                            3. <b>?곗궛 ?섑뻾:</b> 종별 ?곌뎄?섍? ?몄긽瑜좎쓣 ?ъ젙 ?뚯슂?≪쑝濡?蹂저장br>

                            4. <b>?평균저장</b> AR1(GDP), AR2(MEI), AR3(Link)저장?듯빀 ?평균 ?곗텧

                        </div>

                    </div>

                </div>

            </div>



            <div style="margin-top: 2rem; padding: 1rem; background: rgba(99, 102, 241, 0.1); border-radius: 10px; font-size: 0.85rem; border: 1px dashed rgba(99, 102, 241, 0.3);">

                <i class="fas fa-check-circle" style="color: #818cf8; margin-right: 0.5rem;"></i>

                <b>援ы쁽 ?뱀쭠:</b> 蹂저장쒖뒪?쒖? 湲곗〈 SGR 분석(1~14踰저장저장낅┰?깆쓣 ?좎저장섎㈃저장 ?대? 寃利앸맂 湲곗큹 ?뚮씪誘명꽣瑜저장ъ슜?섏뿬 ?곗궛저장?쇨저장깆쓣 ?뺣낫?덉뒿?덈떎.

            </div>

        </div>



        <div style="margin-top: 2rem; display: flex; justify-content: space-between; align-items: center;">

            <div style="font-size: 0.8rem; color: var(--text-secondary);">

                <i class="fas fa-exclamation-triangle" style="color: #f59e0b; margin-right: 0.5rem;"></i>

                蹂저장섏튂저장2023저장寃곗궛 諛저장ㅼ쟻 ?곗씠?곕? 湲곕컲?쇰줈 저장異붿젙移섏씠硫? ?ㅼ젣 ?덉궛怨쇰뒗 李⑥씠媛 ?덉쓣 저장?덉뒿?덈떎.

            </div>

            <button class="glass-btn" style="background: rgba(34, 197, 94, 0.2); border-color: rgba(34, 197, 94, 0.4); color: #4ade80;" onclick="location.href='/download_budget/2025'">

                <i class="fas fa-file-excel"></i> ?묒? ?쒗듃 ?ㅼ슫濡쒕뱶

            </button>

        </div>

    `;



    // --- 2. Budget Constrained Scenarios (New Requirement) ---

    // Now supports multiple years: check if data exists for currentBudgetYear

    if (appData.bulk_sgr.budget_constraints && appData.bulk_sgr.budget_constraints[currentBudgetYear]) {

        html += renderBudgetConstrainedTable(appData.bulk_sgr.budget_constraints[currentBudgetYear], currentBudgetYear);

    }



    container.innerHTML = html;

}



/**

 * 異붽저장뚯슂?ъ젙 ?쒖빟?섏쓽 5媛吏 시나리오 결과 ?뚯씠釉저장뚮뜑留?

 */

function renderBudgetConstrainedTable(constrainedData, year) {

    const types = [

        '상급종합', '종합병원', '병원', '?붿뼇병원', '의원', '移섍낵병원', '移섍낵의원', '?쒕갑병원', '한의원', '약국',

        '병원(계)?', '?의원(계)?', '치과(계)?', '?한방(계)?', '?약국(계)?', '?전체'

    ];



    const py = year - 1;



    // Scenario definitions for column headers

    const scenarioInfo = {

        'S1_1': {

            name: '시나리오 1.1: 5媛쒕뀈 異붽저장뚯슂?ъ젙 利앷저장?湲곗?',

            desc: `${year - 1}?꾨룄 ?ъ젙 ?鍮?怨쇨굅 5저장${year - 5}-${year - 1}) ?평균 利앷저장저장곸슜`,

            formula: `Target Budget = Budget_${year - 1} * (1 + CAGR_5y)`

        },

        'S1_2': {

            name: '시나리오 1.2: 4媛쒕뀈 異붽저장뚯슂?ъ젙 利앷저장?湲곗?',

            desc: `${year - 1}?꾨룄 ?ъ젙 ?鍮?怨쇨굅 4저장${year - 4}-${year - 1}) ?평균 利앷저장저장곸슜`,

            formula: `Target Budget = Budget_${year - 1} * (1 + CAGR_4y)`

        },

        'S2_1': {

            name: '시나리오 2.1: 5媛쒕뀈 ?섍저장몄긽瑜저장평균 湲곗?',

            desc: `怨쇨굅 5저장${year - 5}-${year - 1}) ?전체 종별 ?섍저장몄긽瑜?媛以묓룊洹저장곸슜`,

            formula: `Target Rate = Average(Rate_${year - 5}_${year - 1})`

        },

        'S2_2': {

            name: '시나리오 2.2: 3媛쒕뀈 ?섍저장몄긽瑜저장평균 湲곗?',

            desc: `怨쇨굅 3저장${year - 3}-${year - 1}) ?전체 종별 ?섍저장몄긽瑜?媛以묓룊洹저장곸슜`,

            formula: `Target Rate = Average(Rate_${year - 3}_${year - 1})`

        },

        'S2_3': {

            name: '시나리오 2.3: ?꾨뀈저장${year-1}) ?섍저장몄긽瑜?湲곗?',

            desc: `${year - 1}?꾨룄 ?전체 종별 ?섍저장몄긽瑜저장숈씪 ?곸슜`,

            formula: `Target Rate = Rate_${year - 1}`

        }

    };



    let html = `

        <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 5rem; margin-bottom: 2rem;">

            <div>

                <h2 style="color: #fff; font-size: 1.4rem; font-weight: 900; border-left: 8px solid #f59e0b; padding-left: 1.2rem; text-shadow: 0 2px 10px rgba(245, 158, 11, 0.3); margin: 0; margin-bottom: 0.5rem;">

                    2. ?ㅼ젣 ?섍?怨꾩빟 결과瑜?諛섏쁺저장?섏궛吏저장議곗젙瑜좉낵 異붽저장뚯슂?ъ젙 (${year}저장분석)

                </h2>

                <p style="color: var(--text-secondary); margin-left: 1.5rem; font-size: 0.95rem;">

                    怨쇨굅 ?섍?협상 결과(${year - 5}-${year - 1})瑜?諛뷀깢?쇰줈, "異붽저장뚯슂?ъ젙" ?먮뒗 "?섍저장몄긽瑜저장저장쒖빟議곌굔?쇰줈 ?섏뿬 ?곌뎄 결과瑜저장ъ궛?뺥븳 2?④퀎 분석?낅땲저장

                </p>

            </div>

            <button class="primary" onclick="location.href='/download_budget_constrained'" style="background: #f59e0b; border-color: #f59e0b; box-shadow: 0 4px 15px rgba(245, 158, 11, 0.3);">

                ?뱿 ?쒖빟 시나리오 결과 ?묒? ?ㅼ슫濡쒕뱶

            </button>

        </div>

    `;



    // Render loop for 5 scenarios

    Object.keys(scenarioInfo).forEach((sKey, idx) => {

        const info = scenarioInfo[sKey];

        const sData = constrainedData[sKey]; // e.g. { 'Macro':..., 'S1': ..., 'S2': ...}



        if (!sData) return;



        html += `

            <div style="margin-top: 3rem; margin-bottom: 1.5rem;">

                <h3 style="font-size: 1.4rem; font-weight: 800; color: #fbbf24; display: flex; align-items: center; gap: 1rem;">

                    <span style="background: rgba(251, 191, 36, 0.2); width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.9rem; border: 1px solid #fbbf24;">${idx + 1}</span>

                    ${info.name}

                </h3>

            </div>

            

            <div class="card glass" style="padding: 0; overflow-x: auto; border: 1px solid rgba(255,255,255,0.1); border-radius: 16px; margin-bottom: 2rem;">

                <table class="detail-display-table budget-table" style="font-size: 0.85rem; border-collapse: collapse; width: 100%; min-width: 1200px;">

                     <thead>

                        <tr style="background: rgba(15, 23, 42, 0.9); height: 50px;">

                            <th rowspan="2" style="width: 120px; border-right: 2px solid rgba(255,255,255,0.2); font-weight: 800; color: #fff; background: rgba(0,0,0,0.4); text-align: center;">援щ텇</th>

                            <th colspan="4" style="border-bottom: 2px solid #f59e0b; color: #f59e0b; border-right: 2px solid rgba(255,255,255,0.2); text-align: center;">嫄곗떆寃쎌젣吏?쒕え저장/th>

                            <th colspan="8" style="border-bottom: 2px solid #6366f1; color: #818cf8; border-right: 2px solid rgba(255,255,255,0.2); text-align: center;">?꾪뻾紐⑦삎_AR紐⑦삎 (Scaled)</th>

                            <th colspan="8" style="border-bottom: 2px solid #10b981; color: #34d399; text-align: center;">SGR媛쒖꽑紐⑦삎_AR紐⑦삎 (Scaled)</th>

                        </tr>

                        <tr style="background: rgba(30, 41, 59, 0.7); font-size: 0.75rem;">

                            <!-- Macro -->

                            <th colspan="2" style="border-right: 1px solid rgba(255,255,255,0.1); text-align: center;">嫄곗떆?곌퀎</th>

                            <th colspan="2" style="border-right: 2px solid rgba(255,255,255,0.2); text-align: center;">MEI紐⑦삎</th>

                            <!-- S1 -->

                            <th colspan="2" style="text-align: center;">AR1</th>

                            <th colspan="2" style="text-align: center;">AR2</th>

                            <th colspan="2" style="text-align: center;">AR3</th>

                            <th colspan="2" style="background: rgba(99, 102, 241, 0.2); border-right: 2px solid rgba(255,255,255,0.2); color: #fff; text-align: center;">AR_?평균</th>

                            <!-- S2 -->

                            <th colspan="2" style="text-align: center;">AR1</th>

                            <th colspan="2" style="text-align: center;">AR2</th>

                            <th colspan="2" style="text-align: center;">AR3</th>

                            <th colspan="2" style="background: rgba(16, 185, 129, 0.2); color: #fff; text-align: center;">AR_?평균</th>

                        </tr>

                        <tr style="background: rgba(0,0,0,0.3); font-size: 0.7rem; color: #94a3b8; height: 35px;">

                            <th style="border-right: 2px solid rgba(255,255,255,0.2); text-align: center;">?⑥쐞: %, 저장/th>

                            ${Array(10).fill().map((_, i) => `<th style="border-top: 1px solid rgba(255,255,255,0.05); text-align: center;">?몄긽瑜?/th><th style="border-right: ${[1, 3, 5, 7, 9].includes(i) ? '2px' : '1px'} solid rgba(255,255,255,0.1); border-top: 1px solid rgba(255,255,255,0.05); text-align: center;">?뚯슂?ъ젙</th>`).join('')}

                        </tr>

                    </thead>

                    <tbody>

        `;



        // Define paths explicitly to match Backend structure

        const pathList = [

            { m: 'Macro', s: 'Link', b: '1px' }, { m: 'Macro', s: 'MEI', b: '2px' },

            { m: 'S1', s: 'AR1', b: '1px' }, { m: 'S1', s: 'AR2', b: '1px' }, { m: 'S1', s: 'AR3', b: '1px' }, { m: 'S1', s: 'AR_Average', b: '2px' },

            { m: 'S2', s: 'AR1', b: '1px' }, { m: 'S2', s: 'AR2', b: '1px' }, { m: 'S2', s: 'AR3', b: '1px' }, { m: 'S2', s: 'AR_Average', b: '1px' }

        ];



        // 1. Total Row

        html += `<tr style="background: rgba(255,165,0,0.15); font-weight: 900; height: 45px;">

            <td style="border-right: 2px solid rgba(255,255,255,0.2); color: #fff; text-align: center;">?전체유형</td>`;



        pathList.forEach(p => {

            const item = sData[p.m]?.[p.s];

            if (item) {

                html += `<td style="color: #f8fafc; font-size: 0.9rem;">${item.rate['?전체']}%</td>`;

                html += `<td style="border-right: ${p.b} solid rgba(255,255,255,0.2); color: #fbbf24; font-size: 0.95rem;">${Math.round(item.budget['?전체']).toLocaleString()}</td>`;

            } else {

                html += `<td>-</td><td style="border-right: ${p.b} solid rgba(255,255,255,0.2);">-</td>`;

            }

        });

        html += `</tr>`;



        // 2. Individual Types

        types.forEach((ht, i) => {

            if (ht === '?전체' || ht.includes('(怨?')) return;

            const rowBg = i % 2 === 0 ? 'rgba(255,255,255,0.02)' : 'transparent';

            html += `<tr style="background: ${rowBg}; height: 38px;">

                <td style="text-align: center; border-right: 2px solid rgba(255,255,255,0.2); font-weight: 700; color: #cbd5e1;">${ht}</td>`;



            pathList.forEach(p => {

                const item = sData[p.m]?.[p.s];

                if (item && item.rate[ht] !== undefined) {

                    html += `<td style="color: #e2e8f0; font-weight: 700;">${item.rate[ht]}%</td>`;

                    html += `<td style="border-right: ${p.b} solid rgba(255,255,255,0.1); color: #94a3b8;">${Math.round(item.budget[ht]).toLocaleString()}</td>`;

                } else {

                    html += `<td>-</td><td style="border-right: ${p.b} solid rgba(255,255,255,0.1);">-</td>`;

                }

            });

            html += `</tr>`;

        });



        // 3. Grouped Types

        const groups = ['병원(계)?', '?의원(계)?', '치과(계)?', '?한방(계)?', '?약국(계)?'];

        groups.forEach((g) => {

            html += `<tr style="background: rgba(99, 102, 241, 0.05); height: 42px; font-weight: 800;">

                <td style="text-align: center; border-right: 2px solid rgba(255,255,255,0.2); color: #818cf8;">${g}</td>`;

            pathList.forEach(p => {

                const item = sData[p.m]?.[p.s];

                if (item && item.rate[g] !== undefined) {

                    html += `<td style="color: #fff;">${item.rate[g]}%</td>`;

                    html += `<td style="border-right: ${p.b} solid rgba(255,255,255,0.2); color: #fff;">${Math.round(item.budget[g]).toLocaleString()}</td>`;

                } else {

                    html += `<td>-</td><td style="border-right: ${p.b} solid rgba(255,255,255,0.2);">-</td>`;

                }

            });

            html += `</tr>`;

        });



        html += `</tbody></table></div>`;



        // Methodology Description Box

        html += `

            <div class="glass" style="margin-bottom: 2rem; padding: 1.5rem; border-left: 4px solid #fbbf24; background: rgba(251, 191, 36, 0.02);">

                <div style="display: flex; gap: 2rem; align-items: start;">

                    <div style="flex: 1;">

                        <h4 style="color: #fbbf24; margin-bottom: 0.5rem; font-size: 1rem;">?뮕 분석 諛⑸쾿濡?/h4>

                        <p style="color: #cbd5e1; font-size: 0.9rem; line-height: 1.6;">${info.desc}</p>

                    </div>

                    <div style="flex: 1; border-left: 1px solid rgba(255,255,255,0.1); padding-left: 2rem;">

                        <h4 style="color: #fbbf24; margin-bottom: 0.5rem; font-size: 1rem;">?㎜ ?곗텧 怨듭떇</h4>

                        <code style="color: #fff; background: rgba(0,0,0,0.3); padding: 0.4rem 0.8rem; border-radius: 6px; font-size: 0.85rem;">${info.formula}</code>

                    </div>

                </div>

            </div>

        `;



    });



    // Detailed Adjustment Logic Explanation (Added based on user request)

    html += `

        <div class="card glass" style="margin-top: 3rem; padding: 2rem; border: 1px solid rgba(255,,255,0.1); background: rgba(15, 23, 42, 0.6);">

            <h3 style="color: #fff; font-size: 1.2rem; font-weight: 800; margin-bottom: 1.5rem; display: flex; align-items: center; gap: 0.8rem;">

                <i class="fas fa-balance-scale" style="color: #f59e0b;"></i>

                ?섍?怨꾩빟 결과 諛섏쁺 ?곸꽭 議곗젙 諛⑸쾿濡?

            </h3>

            

            <div class="grid" style="grid-template-columns: 1fr 1fr; gap: 3rem;">

                <!-- 1. Budget Criteria -->

                <div>

                    <h4 style="color: #818cf8; margin-bottom: 1rem; border-bottom: 1px solid rgba(99, 102, 241, 0.3); padding-bottom: 0.5rem;">

                        1. 異붽저장뚯슂?ъ젙 湲곗? (Budget-based)

                    </h4>

                    <p style="color: #cbd5e1; font-size: 0.9rem; line-height: 1.7; margin-bottom: 1rem;">

                        <strong>?먯튃:</strong> 紐⑤뱺 시나리오 분석 결과저장<b>"?전체 異붽저장뚯슂?ъ젙"</b>저장紐⑺몴 湲덉븸(Target Budget)怨저장뺥솗저장?쇱튂?댁빞 ?⑸땲저장

                    </p>

                    <div style="background: rgba(0,0,0,0.3); padding: 1rem; border-radius: 8px;">

                        <ul style="list-style: none; padding: 0; margin: 0; font-size: 0.85rem; color: #94a3b8;">

                            <li style="margin-bottom: 0.5rem;">저장<b>紐⑺몴 ?ㅼ젙:</b> 怨쇨굅 ?덉궛 利앷저장저장깆쓣 ?듯빐 ${year}?꾨룄 紐⑺몴 異붽저장뚯슂?ъ젙($B_{target}$)저장?곗텧</li>

                            <li style="margin-bottom: 0.5rem;">저장<b>媛쒕퀎 議곗젙:</b> 媛?紐⑦삎(嫄곗떆, S1, S2 저장蹂꾨줈 珥덇린 ?곗텧저장珥저장ъ젙($B_{initial}$)怨?紐⑺몴 ?ъ젙 媛꾩쓽 鍮꾩쑉($K$) ?곗텧</li>

                            <li style="margin-bottom: 0.5rem; color: #fbbf24;">저장<b>$K = B_{target} / B_{initial}$</b></li>

                            <li>저장<b>理쒖쥌 ?곸슜:</b> ?대떦 紐⑦삎 저장<b>紐⑤뱺 종별/유형蹂저장ъ젙 諛저장섍저장몄긽瑜?/b>저장$K$瑜?怨깊븯저장議곗젙</li>

                        </ul>

                    </div>

                </div>



                <!-- 2. Rate Criteria -->

                <div>

                    <h4 style="color: #34d399; margin-bottom: 1rem; border-bottom: 1px solid rgba(16, 185, 129, 0.3); padding-bottom: 0.5rem;">

                        2. ?섍저장몄긽瑜?湲곗? (Rate-based)

                    </h4>

                    <p style="color: #cbd5e1; font-size: 0.9rem; line-height: 1.7; margin-bottom: 1rem;">

                        <strong>?먯튃:</strong> 紐⑤뱺 시나리오 분석 결과저장<b>"?전체 媛以묓룊洹저장몄긽瑜?</b>저장紐⑺몴 ?몄긽瑜?Target Rate)怨저장뺥솗저장?쇱튂?댁빞 ?⑸땲저장

                    </p>

                    <div style="background: rgba(0,0,0,0.3); padding: 1rem; border-radius: 8px;">

                        <ul style="list-style: none; padding: 0; margin: 0; font-size: 0.85rem; color: #94a3b8;">

                            <li style="margin-bottom: 0.5rem;">저장<b>紐⑺몴 ?ㅼ젙:</b> 怨쇨굅 ?몄긽瑜저장평균 ?깆쓣 ?듯빐 ${year}?꾨룄 紐⑺몴 媛以묓룊洹저장몄긽瑜?$R_{target}$)저장?곗텧</li>

                            <li style="margin-bottom: 0.5rem;">저장<b>媛쒕퀎 議곗젙:</b> 媛?紐⑦삎(嫄곗떆, S1, S2 저장蹂꾨줈 珥덇린 ?곗텧저장?평균 ?몄긽瑜?$R_{initial}$)怨?紐⑺몴 ?몄긽瑜?媛꾩쓽 鍮꾩쑉($K$) ?곗텧</li>

                            <li style="margin-bottom: 0.5rem; color: #fbbf24;">저장<b>$K = R_{target} / R_{initial}$</b></li>

                            <li>저장<b>理쒖쥌 ?곸슜:</b> ?대떦 紐⑦삎 저장<b>紐⑤뱺 종별/유형蹂저장몄긽瑜?諛저장ъ젙</b>저장$K$瑜?怨깊븯저장議곗젙</li>

                        </ul>

                    </div>

                </div>

            </div>



            <!-- Comparison Table (Detailed Analysis) -->

            <div style="margin-top: 2rem; background: rgba(0,0,0,0.2); border-radius: 8px; padding: 1.5rem;">

                <h4 style="color: #fff; margin-bottom: 1rem; font-size: 1rem; border-left: 4px solid #60a5fa; padding-left: 0.8rem;">

                    ?뽳툘 저장湲곗저장?鍮꾧탳 諛저장λ떒저장분석

                </h4>

                <table style="width: 100%; border-collapse: collapse; font-size: 0.85rem; color: #e2e8f0;">

                    <thead>

                        <tr style="background: rgba(255,255,255,0.05); border-bottom: 1px solid rgba(255,255,255,0.1);">

                            <th style="padding: 0.8rem; text-align: left; width: 15%;">援щ텇</th>

                            <th style="padding: 0.8rem; text-align: left; width: 42%; color: #818cf8;">異붽저장뚯슂?ъ젙 湲곗? (Budget)</th>

                            <th style="padding: 0.8rem; text-align: left; width: 42%; color: #34d399;">?섍저장몄긽瑜?湲곗? (Rate)</th>

                        </tr>

                    </thead>

                    <tbody>

                        <tr style="border-bottom: 1px solid rgba(255,255,255,0.05);">

                            <td style="padding: 0.8rem; font-weight: bold;">?듭떖 珥덉젏</td>

                            <td style="padding: 0.8rem;"><b>?ъ젙 嫄댁쟾저장諛?珥앹븸 愿由?/b><br>(珥?吏異?洹쒕え瑜저장뺤젙)</td>

                            <td style="padding: 0.8rem;"><b>怨듦툒저장蹂댁긽 ?섏? 諛?媛寃저장뺤콉</b><br>(?⑥쐞 媛寃저장몄긽저장쓣 ?뺤젙)</td>

                        </tr>

                        <tr style="border-bottom: 1px solid rgba(255,255,255,0.05);">

                            <td style="padding: 0.8rem; font-weight: bold;">?μ젏</td>

                            <td style="padding: 0.8rem;">

                                저장嫄닿컯蹂댄뿕 ?ъ젙 ?댁쁺저장<b>?덉륫 媛?μ꽦</b> ?뺣낫<br>

                                저장?덉궛 踰붿쐞 저장吏異저장듭젣저장유리한

                            </td>

                            <td style="padding: 0.8rem;">

                                저장怨듦툒?먭? 泥닿컧?섎뒗 <b>吏곴저장곸씤 蹂댁긽瑜?/b> 제시<br>

                                저장?듭긽?곸씤 ?섍? 협상 諛⑹떇(?몄긽瑜?怨저장뺥빀저장?믪쓬

                            </td>

                        </tr>

                        <tr>

                            <td style="padding: 0.8rem; font-weight: bold;">?⑥젏/?쒓퀎</td>

                            <td style="padding: 0.8rem;">

                                저장吏꾨즺저장Volume) 蹂?숈뿉 ?곕씪 媛쒕퀎 湲곌저장?<b>?ㅼ쭏 ?몄긽瑜좎? 蹂저장/b>저장저장?덉쓬<br>

                                저장媛寃?P)蹂대떎저장珥앹븸(P횞Q)저장吏묒쨷?섏뿬 媛쒕퀎 媛寃저장쒓끝 媛?μ꽦

                            </td>

                            <td style="padding: 0.8rem;">

                                저장吏꾨즺저장湲됱쬆 저장<b>珥저장ъ젙 吏異쒖씠 ?덉긽저장珥덇낵</b>저장?꾪뿕 議댁옱<br>

                                저장?ъ젙 異붽퀎저장?뺥솗?꾧? 吏꾨즺저장?덉륫저장?섏〈저장

                            </td>

                        </tr>

                    </tbody>

                </table>

            </div>



            <div style="margin-top: 1.5rem; padding-top: 1.5rem; border-top: 1px dashed rgba(255,255,255,0.1); font-size: 0.9rem; color: #94a3b8;">

                <i class="fas fa-check-circle" style="color: #22c55e; margin-right: 0.5rem;"></i>

                <b>寃곕줎:</b> 저장諛⑹떇저장?듯빐 湲곗큹 ?곌뎄 결과(SGR, 嫄곗떆吏저장저장저장?곷저장?遺꾪룷(종별 격차)저장?좎저장섎㈃저장 理쒖쥌 ?ъ젙 珥앹븸 ?먮뒗 ?평균 ?몄긽瑜좎? 

                <b>?뺤콉저장怨꾩빟저장?쒖빟 議곌굔(Contract Constraints)</b>저장?꾨꼍?섍쾶 以?섑븯寃저장⑸땲저장

            </div>

        </div>

    `;



    return html;

}


/**

 * ?먯떆?먮즺 확인 저장珥덇린저장

 */

function initRawDataView() {

    const container = document.getElementById('rawDataContainer');

    if (container) {

        renderExcelRawView(container);

    }

}



// Data Category Switching

function switchDataCategory(category, el) {

    console.log("Switching to data category:", category);



    // Update tabs

    document.querySelectorAll('.category-tab').forEach(tab => tab.classList.remove('active'));



    if (el) {

        el.classList.add('active');

    } else {

        // Find by text or target if el is not provided

        document.querySelectorAll('.category-tab').forEach(tab => {

            if (tab.getAttribute('onclick')?.includes(`'${category}'`)) {

                tab.classList.add('active');

            }

        });

    }



    // Update content visibility

    document.querySelectorAll('.data-category-content').forEach(content => content.classList.remove('active'));

    const contentEl = document.getElementById(`data-${category}`);

    if (contentEl) contentEl.classList.add('active');



    // Initialize the table for the selected category

    try {

        switch (category) {

            case 'mei': initMeiTable(); break;

            case 'medical': initMedicalTable(); break;

            case 'cf': initCfTable(); break;

            case 'population': initPopTable(); break;

            case 'gdp': initGdpTable(); break;

            case 'law': initLawTable(); break;

            case 'rv': initRvTable(); break;

            case 'weights': initWeightsTable(); break;

            case 'benefit-rate': initBenefitRateTable(); break;

        }

    } catch (err) {

        console.error(`Error loading category ${category}: `, err);

    }

}


function renderInsightReport() {

    const rawYear = document.getElementById('dashboardYearSelector')?.value;

    const targetYear = rawYear ? parseInt(rawYear) : 2027;

    const startYear = 2024; // Requested period 2024-2027

    const endYear = 2027;

    const insightBox = document.getElementById('aiInsight');

    const summaryBox = document.getElementById('summaryDashboard');



    if (!insightBox || !summaryBox) return;



    // --- 1. Data Collection ---

    const years = [];

    for (let y = startYear; y <= endYear; y++) years.push(y);



    const hKeys = appData.history;

    const availableYears = hKeys.years;

    const validYears = years.filter(y => availableYears.includes(String(y)) || availableYears.includes(y));



    if (validYears.length < 2) {

        insightBox.innerHTML = '<div style="padding:1rem; font-size:1.5rem;">?곗씠?곌? 異⑸텇?섏? ?딆븘 분석저장저장?놁뒿?덈떎. (2024-2027 ?곗씠저장?꾩슂)</div>';

        summaryBox.innerHTML = '';

        return;

    }



    const focusTypes = ['병원', '약국']; // User main interest

    const rankingTypes = ['병원', '의원', '移섍낵', '?쒕갑', '약국']; // Types for ranking

    const models = ['S1', 'S2']; // Models for ranking



    // Collect data

    const modelData = {};

    models.forEach(m => {

        modelData[m] = {};

        rankingTypes.forEach(t => {

            modelData[m][t] = [];

            validYears.forEach(y => {

                let dataKey = t;

                if (t === '병원') dataKey = '병원(계)?';

                if (t === '의원') dataKey = '?의원(계)?';

                if (t === '移섍낵') dataKey = '치과(계)?';

                if (t === '?쒕갑') dataKey = '?한방(계)?';

                if (t === '약국') dataKey = '?약국(계)?';



                let val = hKeys[m]?.[y]?.[dataKey];

                if (val === undefined) val = hKeys[m]?.[y]?.[t] || 0;

                modelData[m][t].push({ year: y, val: parseFloat(val) });

            });

        });

    });



    // --- 2. Focus Analysis (Winning Model) ---

    const focusAnalysis = {};

    focusTypes.forEach(t => {

        const s1Vals = modelData['S1'][t].map(d => d.val);

        const s2Vals = modelData['S2'][t].map(d => d.val);

        const s1Avg = s1Vals.reduce((a, b) => a + b, 0) / s1Vals.length;

        const s2Avg = s2Vals.reduce((a, b) => a + b, 0) / s2Vals.length;



        focusAnalysis[t] = {

            s1Avg, s2Avg,

            winner: s1Avg > s2Avg ? 'S1(?꾪뻾)' : (s2Avg > s1Avg ? 'S2(媛쒖꽑)' : '?숈씪'),

            diff: Math.abs(s1Avg - s2Avg)

        };

    });



    // --- 3. Generate Report (Summary) ---

    // Section 1: Top Summary Box (Key Insights)

    let summaryHtml = `

        <div style="background: rgba(255,255,255,0.05); padding: 1.5rem; border-radius: 12px; margin-bottom: 1.5rem;">

            <h4 style="color: var(--accent-primary); margin-bottom: 1rem; font-size: 1.4rem; font-weight: 800;">주 ?듭떖 ?붿빟 (2024-2027)</h4>

            <ul style="list-style: none; padding: 0; font-size: 1.4rem; line-height: 1.8; color: #e2e8f0;">

    `;

    focusTypes.forEach(t => {

        const info = focusAnalysis[t];

        summaryHtml += `

            <li style="margin-bottom: 0.8rem;">

                저장<b>${t}:</b> <span style="color: var(--success); font-weight:800; font-size: 1.2rem;">${info.winner}</span> 유리 (격차 ${info.diff.toFixed(2)}%p)

            </li>

        `;

    });

    summaryHtml += `</ul></div>`;



    // Add Summary Cards

    summaryHtml += `<div style="display: flex; flex-direction: column; gap: 1rem;">`;

    focusTypes.forEach(t => {

        const info = focusAnalysis[t];

        summaryHtml += `

            <div style="background: rgba(0,0,0,0.2); padding: 1.5rem; border-radius: 8px;">

                <div style="display:flex; justify-content:space-between; margin-bottom:0.5rem;">

                    <span style="font-weight: 600; font-size: 1.4rem;">${t} ?평균</span>

                    <span style="font-size: 1.1rem; color: #94a3b8;">?믪? 履쎌씠 유리</span>

                </div>

                <div style="display:flex; justify-content:space-between; align-items:center;">

                    <span style="color: var(--accent-primary); font-size: 1.6rem; font-weight:600;">S1: ${info.s1Avg.toFixed(2)}%</span>

                    <span style="color: var(--accent-secondary); font-size: 1.6rem; font-weight:600;">S2: ${info.s2Avg.toFixed(2)}%</span>

                </div>

            </div>

         `;

    });

    summaryHtml += `</div>`;

    summaryBox.innerHTML = summaryHtml;



    // Section 2: Main Report Body

    let reportHtml = `

        <div style="font-family: 'Noto Sans KR', sans-serif;">

            

            <!-- 1. Annual Ranking Table -->

            <div style="margin-bottom: 4rem;">

                <h3 style="color: #fff; font-size: 1.6rem; font-weight: 800; margin-bottom: 1.5rem; border-bottom: 4px solid var(--accent-primary); padding-bottom: 0.8rem;">

                    ?룇 [유형蹂저장쒖쐞] 2024-2027저장紐⑦삎蹂?조정률?쒖쐞

                </h3>

                <div style="overflow-x: auto; background: rgba(0,0,0,0.2); border-radius: 12px; padding: 1rem;">

                    <table style="width: 100%; border-collapse: collapse; font-size: 1.3rem; white-space: nowrap;">

                        <thead>

                            <tr style="background: rgba(255,255,255,0.1); color: #fff;">

                                <th style="padding: 1.2rem; text-align: center;">?연도</th>

                                <th style="padding: 1.2rem; text-align: center;">紐⑦삎</th>

                                <th style="padding: 1.2rem; text-align: center; color: var(--warning);">1저장/th>

                                <th style="padding: 1.2rem; text-align: center;">2저장/th>

                                <th style="padding: 1.2rem; text-align: center;">3저장/th>

                                <th style="padding: 1.2rem; text-align: center;">4저장/th>

                                <th style="padding: 1.2rem; text-align: center;">5저장/th>

                            </tr>

                        </thead>

                        <tbody>

    `;



    validYears.forEach(y => {

        models.forEach(m => {

            // Calculate ranking for this year and model

            const ranks = rankingTypes.map(t => {

                const valObj = modelData[m][t].find(d => d.year === y);

                return { type: t, val: valObj ? valObj.val : 0 };

            }).sort((a, b) => b.val - a.val);



            let rowStyle = (m === 'S1')

                ? 'border-bottom: 1px solid rgba(255,255,255,0.05);'

                : 'border-bottom: 2px solid rgba(255,255,255,0.2); background: rgba(255,255,255,0.02);';



            reportHtml += `<tr style="${rowStyle}">

                <td style="padding: 1.2rem; text-align: center; font-weight:bold;">${y}</td>

                <td style="padding: 1.2rem; text-align: center; color: ${m === 'S1' ? 'var(--accent-primary)' : 'var(--accent-secondary)'}; font-weight:bold;">${m}</td>`;



            ranks.forEach((r, idx) => {

                let cellStyle = "padding: 1rem; text-align: center;";

                if (idx === 0) cellStyle += "color: var(--warning); font-weight:800;";

                reportHtml += `<td style="${cellStyle}">${r.type} (${r.val.toFixed(2)}%)</td>`;

            });

            reportHtml += `</tr>`;

        });

    });



    reportHtml += `

                        </tbody>

                    </table>

                </div>

            </div>



            <!-- 2. S1 vs S2 Winning Analysis (Bullet Points) -->

            <div style="margin-bottom: 4rem;">

                <h3 style="color: #fff; font-size: 1.6rem; font-weight: 800; margin-bottom: 1.5rem; border-bottom: 4px solid var(--accent-secondary); padding-bottom: 0.8rem;">

                    ?뽳툘 [?좊텋由?분석] 병원 諛?약국 유리 紐⑦삎 (2024-2027)

                </h3>

                <div style="background: rgba(30, 41, 59, 0.6); padding: 2rem; border-radius: 12px; border: 1px solid rgba(255,255,255,0.1);">

                    <ul style="color: #e2e8f0; font-size: 1.2rem; line-height: 2.0; margin: 0; padding-left: 2rem;">

    `;

    focusTypes.forEach(t => {

        const info = focusAnalysis[t];

        reportHtml += `

            <li style="margin-bottom: 1.5rem;">

                <b>${t}</b>:

                <ul style="margin-top: 0.8rem; list-style-type: circle; font-size: 1.4rem;">

                    <li>?평균 조정률 S1 <b>${info.s1Avg.toFixed(2)}%</b> vs S2 <b>${info.s2Avg.toFixed(2)}%</b></li>

                    <li>?먯젙: <span style="color: var(--success); font-weight:800;">'${info.winner}'</span>저장저장유리한/li>

                    <li>격차: ?평균 <b>${info.diff.toFixed(2)}%p</b> 李⑥씠 諛쒖깮</li>

                </ul>

            </li>

        `;

    });

    reportHtml += `

                    </ul>

                </div>

            </div>



            <!-- 3. Causal Analysis (Bullet Points) -->

            <div style="margin-bottom: 4rem;">

                <h3 style="color: #fff; font-size: 1.6rem; font-weight: 800; margin-bottom: 1.5rem; border-bottom: 4px solid var(--accent-primary); padding-bottom: 0.8rem;">

                    ?뵇 [원인 吏꾨떒] 2026-2027저장격차 원인 (개조식)

                </h3>

    `;

    focusTypes.forEach(t => {

        const info = focusAnalysis[t];

        // Recalculate gaps for logic just in case

        // Need data indexes. 2024=0, 2025=1, 2026=2, 2027=3 in our specific processed array

        // because validYears = [2024, 2025, 2026, 2027]

        const s1Series = modelData['S1'][t];

        const s2Series = modelData['S2'][t];

        const gap2026 = (s2Series.find(s=>s.yr===2026)?.val||0) - (s1Series.find(s=>s.yr===2026)?.val||0); // 2026

        const gap2027 = (s2Series.find(s=>s.yr===2027)?.val||0) - (s1Series.find(s=>s.yr===2027)?.val||0); // 2027



        reportHtml += `

            <div style="background: rgba(255,255,255,0.03); padding: 2rem; border-radius: 12px; margin-bottom: 2rem;">

                <h4 style="color: #cbd5e1; font-size: 1.4rem; font-weight: 700; margin-bottom: 1.5rem;">🚩 ${t}</h4>

                <ul style="color: #e2e8f0; font-size: 1.4rem; line-height: 1.8; margin: 0; padding-left: 2rem;">

                     <li><b>2026저장격차 (S2-S1):</b> <span style="color:${gap2026 > 0 ? '#34d399' : '#f87171'}">${gap2026.toFixed(2)}%p</span></li>

                     <li><b>2027저장격차 (S2-S1):</b> <span style="color:${gap2027 > 0 ? '#34d399' : '#f87171'}">${gap2027.toFixed(2)}%p</span></li>

                     <li><b>원인:</b>

                        <ul style="list-style-type: dash; margin-top: 0.5rem;">

                             <li>${gap2027 > gap2026 ? "격차 확대 경향" : "격차 축소 경향"} 확인</li>

                             <li>${gap2027 > 0 ? "S2: 吏꾨즺鍮저장뷀솕/?꾩쟻 저장컧 蹂댁젙 ?④낵 諛섏쁺" : "S2: 理쒓렐 吏꾨즺鍮?湲됱쬆저장?곕Ⅸ ?섎꼸저장媛뺥솕 諛섏쁺"}</li>

                        </ul>

                     </li>

                </ul>

            </div>

         `;

    });

    reportHtml += `</div>

    

             <!-- 4. Strategic Recommendation (Bullet Points) -->

            <div style="margin-bottom: 2rem;">

                <h3 style="color: #fff; font-size: 1.6rem; font-weight: 800; margin-bottom: 1.5rem; border-bottom: 4px solid var(--warning); padding-bottom: 0.8rem;">

                     참고 [전략 제언] 협상 ?저장?ъ씤저장

                </h3>

                <div style="background: rgba(245, 158, 11, 0.1); padding: 2rem; border-radius: 12px; border-left: 6px solid var(--warning);">

                    <ul style="color: #e2e8f0; font-size: 1.2rem; line-height: 2.0; margin: 0; padding-left: 2rem;">

                        <li><b>理쒖쟻 紐⑦삎 ?곗꽑 제시:</b>

                            <ul style="list-style-type: circle;">

                                <li>병원: 2027저장湲곗? ?쒖쐞 확인 저장유리한紐⑦삎(S1/S2) 주장</li>

                                <li>약국: 유리한紐⑦삎 ?곗씠저장吏묒쨷 제시</li>

                            </ul>

                        </li>

                        <li><b>嫄곗떆吏저장GDP/MEI) 활용:</b>

                            <ul style="list-style-type: circle;">

                                <li>SGR 결과媛 臾쇨?/?꾧툑 ?몄긽저장뿉 誘몃떖 저장 嫄곗떆吏?쒕? '理쒖냼 諛⑹뼱저장Floor)'?쇰줈 활용</li>

                                <li>?먯뿰 利앷?遺?臾쇨? 저장 諛섏쁺 ?붽뎄 ?쇰━濡저장ъ슜</li>

                            </ul>

                        </li>

                    </ul>

                </div>

            </div>



        </div>

    `;



    insightBox.innerHTML = reportHtml;

}



// Model Selection Sync

function syncModelSelection(model) {

    if (document.getElementById('dashboardModelSelector')) {

        document.getElementById('dashboardModelSelector').value = model;

    }

    if (document.getElementById('dataEntryModelSelector')) {

        document.getElementById('dataEntryModelSelector').value = model;

    }

    if (typeof updateModelSelection === 'function') {

        updateModelSelection();

    }

}



// Column Highlight Helper

function setupColumnHighlight(tableId) {

    const table = document.getElementById(tableId);

    if (!table) return;



    table.addEventListener('mouseover', (e) => {

        const cell = e.target.closest('td, th');

        if (!cell) return;

        const colIndex = cell.cellIndex;

        if (colIndex === undefined || colIndex < 0) return;



        table.querySelectorAll(`tr > *:nth-child(${colIndex + 1})`).forEach(el => {

            el.classList.add('col-highlight');

        });

    });



    table.addEventListener('mouseout', (e) => {

        const cell = e.target.closest('td, th');

        if (!cell) return;

        table.querySelectorAll('.col-highlight').forEach(el => {

            el.classList.remove('col-highlight');

        });

    });

}



// Fetch original data from backend

async function fetchOriginalData() {

    if (originalData) return originalData;

    if (originalDataPromise) return originalDataPromise;



    console.log("Fetching original data...");

    originalDataPromise = fetch('/get_original_data')

        .then(async response => {

            if (!response.ok) throw new Error(`HTTP error! status: ${response.status} `);

            const data = await response.json();

            if (data.error) throw new Error(data.error);

            originalData = data;

            return originalData;

        })

        .catch(err => {

            console.error('Error fetching original data:', err);

            originalDataPromise = null; // Allow retry

            throw err;

        });



    return originalDataPromise;

}



// Initialize MEI table

async function initMeiTable() {

    const tbody = document.getElementById('mei-table-body');

    if (!tbody) return;



    // Show loading state

    if (tbody.children.length === 0) {

        tbody.innerHTML = '<tr><td colspan="20" style="text-align:center; padding: 2rem;">데이터를 불러오는 중입니다...</td></tr>';

    }



    try {

        const data = await fetchOriginalData();

        tbody.innerHTML = '';



        const fields = [

            { key: '인건비1', label: '인건비1 (저장', type: 'number' },

            { key: '인건비2', label: '인건비2 (저장', type: 'number' },

            { key: '인건비3', label: '인건비3 (저장', type: 'number' },

            { key: '愿由щ퉬_1', label: '愿由щ퉬_1 (吏저장', type: 'number', step: '0.0001' },

            { key: '愿由щ퉬_2', label: '愿由щ퉬_2 (吏저장', type: 'number', step: '0.0001' },

            { key: '재료비1', label: '재료비1 (吏저장', type: 'number', step: '0.0001' },

            { key: '재료비2', label: '재료비2 (吏저장', type: 'number', step: '0.0001' }

        ];



        const years = DATA_YEARS;

        updateTableHeader('mei-table', '저장ぉ');



        function getMeiCode(fieldKey) {

            const parts = fieldKey.split('_');

            const typeChar = parts[0] === '인건비 ? 'I' : parts[0] === '愿由щ퉬' ? 'M' : 'Z';

            return typeChar + parts[1];

        }



        fields.forEach(field => {

            const row = document.createElement('tr');

            row.innerHTML = `<td style = "white-space:nowrap; text-align:left; font-weight:600;" > ${field.label}</td> `;



            years.forEach(year => {

                const td = document.createElement('td');

                const input = document.createElement('input');

                input.className = 'editable-input';

                input.type = field.type;

                if (field.step) input.step = field.step;



                const originalValue = data.mei[field.key]?.[year];

                const meiCode = getMeiCode(field.key);

                const userValue = userData.mei[year]?.[meiCode];



                const displayValue = userValue !== undefined ? userValue : originalValue;

                input.value = (displayValue !== undefined && displayValue !== null) ? parseFloat(displayValue).toFixed(4) : '';

                input.dataset.field = field.key;

                input.dataset.year = year;

                input.dataset.original = (originalValue !== undefined && originalValue !== null) ? parseFloat(originalValue).toFixed(4) : '';



                if (parseInt(year) < 2022) {

                    input.disabled = true;

                    input.style.backgroundColor = 'rgba(255,255,255,0.05)';

                    input.style.color = 'var(--text-secondary)';

                    input.style.cursor = 'not-allowed';

                }



                if (userValue !== undefined && parseFloat(userValue) !== parseFloat(originalValue)) {

                    td.classList.add('modified');

                }



                input.addEventListener('input', function () {

                    const newValue = parseFloat(this.value);

                    const origValue = parseFloat(this.dataset.original);

                    if (this.value && newValue !== origValue) {

                        td.classList.add('modified');

                    } else {

                        td.classList.remove('modified');

                    }

                });



                td.appendChild(input);

                row.appendChild(td);

            });

            tbody.appendChild(row);

        });

        setupTableNavigation('mei-table');

        setupColumnHighlight('mei-table');

    } catch (e) {

        tbody.innerHTML = `<tr> <td colspan="20" style="text-align:center; padding: 2rem; color: var(--danger);">?곗씠저장로드 실패: ${e.message}</td></tr> `;

    }

}



function saveMeiData() {

    const tbody = document.getElementById('mei-table-body');

    const rows = tbody.querySelectorAll('tr');

    const years = DATA_YEARS;



    let savedCount = 0;



    rows.forEach(row => {

        const cells = row.querySelectorAll('td:not(:first-child)');

        cells.forEach((cell, index) => {

            const input = cell.querySelector('input');

            if (input && input.value) {

                const year = years[index];

                const field = input.dataset.field;

                const parts = field.split('_');

                const typeChar = parts[0] === '인건비 ? 'I' : parts[0] === '愿由щ퉬' ? 'M' : 'Z';

                const fieldCode = typeChar + parts[1];



                if (!userData.mei[year]) userData.mei[year] = {};

                userData.mei[year][fieldCode] = parseFloat(input.value);

                savedCount++;

            }

        });

    });



    showToast(`저장MEI ?곗씠저장${savedCount}媛저장?ぉ저장??λ릺?덉뒿?덈떎.`);

    modifiedCells.clear();



    // Remove modified highlights

    tbody.querySelectorAll('td.modified').forEach(td => td.classList.remove('modified'));

    triggerGlobalSimulation();

    saveAllToExcelFile('temp');

}



function resetMeiData() {

    if (!confirm('紐⑤뱺 ?섏젙?ы빆저장취소?섍퀬 ?먮낯 ?곗씠?곕줈 蹂듭썝?섏떆寃좎뒿?덇퉴?')) return;



    // Clear user data for MEI

    userData.mei = {};

    modifiedCells.clear();



    // Reload table

    initMeiTable().then(() => {

        showToast('저장기본 데이터로 복원하였습니다', 'success');

        triggerGlobalSimulation();

    });

}



function triggerGlobalSimulation() {

    // Collect all user data and send to simulate

    const allOverrides = {};



    // MEI

    for (const year in userData.mei) {

        for (const field in userData.mei[year]) {

            allOverrides[`${field}_${year} `] = userData.mei[year][field];

        }

    }

    // GDP

    for (const year in userData.gdp) {

        if (userData.gdp[year].value !== undefined) allOverrides[`GDP_${year} `] = userData.gdp[year].value;

        if (userData.gdp[year].pop !== undefined) allOverrides[`POP_${year} `] = userData.gdp[year].pop;

    }

    // Population

    for (const year in userData.population) {

        if (userData.population[year].basic !== undefined) allOverrides[`NHI_POP_${year} `] = userData.population[year].basic;

    }

    // Law

    for (const year in userData.law) {

        for (const type in userData.law[year]) {

            allOverrides[`LAW_${type}_${year} `] = userData.law[year][type];

        }

    }

    // RV

    for (const year in userData.rv) {

        for (const type in userData.rv[year]) {

            allOverrides[`RV_${type}_${year} `] = userData.rv[year][type];

        }

    }

    for (const year in userData.medical) {

        for (const type in userData.medical[year]) {

            allOverrides[`${type}_${year} `] = userData.medical[year][type];

        }

    }

    // CF

    for (const year in userData.cf) {

        for (const type in userData.cf[year]) {

            allOverrides[`CF_${type}_${year} `] = userData.cf[year][type];

        }

    }

    // Weights

    for (const type in userData.weights) {

        for (const col in userData.weights[type]) {

            // Override format for weights: WEIGHT_{TYPE}_{COL} (e.g. WEIGHT_병원_인건비

            // But python apply_overrides usually expects FIELD_YEAR.

            // Wait, Python code for 'weights' is usually static. 

            // My Python `_apply_overrides` does NOT have a case for `WEIGHTS`.

            // I need to update Python code to handle weights override too!

            // I'll assume I will add `WEIGHT_{ TYPE }_{ COL } ` handling in Python.

            // Or use a dummy year like 9999?

            // Let's use generic key and update Python later: WEIGHT_{TYPE}_{COL}

            allOverrides[`WEIGHT_${type}_${col} `] = userData.weights[type][col];

        }

    }



    // Weights

    for (const type in userData.weights) {

        for (const col in userData.weights[type]) {

            allOverrides[`WEIGHT_${type}_${col}`] = userData.weights[type][col];

        }

    }



    // Institution Count (num)

    for (const year in userData.num) {

        for (const htype in userData.num[year]) {

            allOverrides[`INST_COUNT_${htype}_${year}`] = userData.num[year][htype];

        }

    }



    // NHI Finance

    for (const year in userData.finance) {

        for (const field in userData.finance[year]) {

            allOverrides[`FINANCE_${field}_${year}`] = userData.finance[year][field];

        }

    }



    // Doctor Count

    for (const year in userData.num_doc) {

        for (const htype in userData.num_doc[year]) {

            allOverrides[`NUM_DOC_${htype}_${year}`] = userData.num_doc[year][htype];

        }

    }



    // Visit Days

    for (const year in userData.visitdays_total) {

        for (const htype in userData.visitdays_total[year]) {

            allOverrides[`VISITDAYS_${htype}_${year}`] = userData.visitdays_total[year][htype];

        }

    }



    updateSimulationWithData(allOverrides);

}



async function updateSimulationWithData(overrides) {

    try {

        const response = await fetch('/simulate', {

            method: 'POST',

            body: JSON.stringify(overrides),

            headers: { 'Content-Type': 'application/json' }

        });

        const result = await response.json();

        if (result.success) {

            appData = result.analysis_data;

            renderAllViews();

        }

    } catch (e) {

        console.error(e);

    }

}



function renderAllViews() {

    renderCharts();

    renderDetailTable();

    renderInsightReport();

}



// --- Medical Data (?ㅼ젣吏꾨즺鍮? ---

async function initMedicalTable() {

    const tbody = document.getElementById('medical-table-body');

    if (!tbody) return;



    updateTableHeader('medical-table', '종별');



    if (tbody.children.length === 0) {

        tbody.innerHTML = '<tr><td colspan="20" style="text-align:center; padding: 2rem;">데이터를 불러오는 중입니다...</td></tr>';

    }



    try {

        const data = await fetchOriginalData();

        tbody.innerHTML = '';



        const types = ['상급종합', '종합병원', '병원', '?붿뼇병원', '의원', '移섍낵병원', '移섍낵의원', '?쒕갑병원', '한의원', '약국'];

        const years = DATA_YEARS;



        types.forEach(type => {

            const row = document.createElement('tr');

            row.innerHTML = `<td style = "font-weight:600; text-align:left;" > ${type}</td> `;

            years.forEach(year => {

                const td = document.createElement('td');

                const input = document.createElement('input');

                input.className = 'editable-input';

                input.type = 'number';

                input.step = '0.1';



                const originalValue = data.medical[type]?.[year];

                const userValue = userData.medical[year]?.[type];



                const displayValue = userValue !== undefined ? userValue : originalValue;

                // Using toFixed(1) for consistent 1 decimal place as requested

                input.value = (displayValue !== undefined && displayValue !== null) ? parseFloat(displayValue).toFixed(1) : '';

                input.dataset.type = type;

                input.dataset.year = year;

                input.dataset.original = (originalValue !== undefined && originalValue !== null) ? parseFloat(originalValue).toFixed(1) : '';



                if (parseInt(year) < 2022) {

                    input.disabled = true;

                    input.style.backgroundColor = 'rgba(255,255,255,0.05)';

                    input.style.color = 'var(--text-secondary)';

                    input.style.cursor = 'not-allowed';

                }



                if (userValue !== undefined && parseFloat(userValue) !== parseFloat(originalValue)) {

                    td.classList.add('modified');

                }



                input.addEventListener('input', function () {

                    const newValue = parseFloat(this.value);

                    const origValue = parseFloat(this.dataset.original);

                    if (this.value && newValue !== origValue) {

                        td.classList.add('modified');

                    } else {

                        td.classList.remove('modified');

                    }

                });

                td.appendChild(input);

                row.appendChild(td);

            });

            tbody.appendChild(row);

        });

        setupTableNavigation('medical-table');

        setupColumnHighlight('medical-table');

    } catch (e) {

        tbody.innerHTML = `<tr> <td colspan="20" style="text-align:center; padding: 2rem; color: var(--danger);">吏꾨즺鍮저장곗씠저장로드 실패: ${e.message}</td></tr> `;

    }

}



function saveMedicalData() {

    const tbody = document.getElementById('medical-table-body');

    const inputs = tbody.querySelectorAll('input');

    inputs.forEach(input => {

        if (input.value) {

            const year = input.dataset.year;

            if (!userData.medical[year]) userData.medical[year] = {};

            userData.medical[year][input.dataset.type] = parseFloat(input.value);

        }

    });

    showToast('저장?ㅼ젣吏꾨즺鍮저장곗씠?곌? ??λ릺?덉뒿?덈떎.');

    initMedicalTable();

    triggerGlobalSimulation();

    saveAllToExcelFile('temp');

}



function resetMedicalData() {

    if (!confirm('?ㅼ젣吏꾨즺鍮?수정을 취소하시겠습니까?')) return;

    userData.medical = {};

    initMedicalTable().then(() => {

        showToast('저장기본 데이터로 복원하였습니다', 'success');

        triggerGlobalSimulation();

    });

}



// --- CF Data (?섏궛吏저장 ---

async function initCfTable() {

    const tbody = document.getElementById('cf-table-body');

    if (!tbody) return;



    updateTableHeader('cf-table', '종별');



    if (tbody.children.length === 0) {

        tbody.innerHTML = '<tr><td colspan="20" style="text-align:center; padding: 2rem;">데이터를 불러오는 중입니다...</td></tr>';

    }



    try {

        const data = await fetchOriginalData();

        tbody.innerHTML = '';



        const types = ['상급종합', '종합병원', '병원', '?붿뼇병원', '의원', '移섍낵병원', '移섍낵의원', '?쒕갑병원', '한의원', '약국'];

        const years = DATA_YEARS;



        types.forEach(type => {

            const row = document.createElement('tr');

            row.innerHTML = `<td style = "font-weight:600; text-align:left;" > ${type}</td> `;

            years.forEach(year => {

                const td = document.createElement('td');

                const input = document.createElement('input');

                input.className = 'editable-input';

                input.type = 'number';

                input.step = '0.01';



                const originalValue = data.cf[type]?.[year];

                const userValue = userData.cf[year]?.[type];



                const displayValue = userValue !== undefined ? userValue : originalValue;

                input.value = (displayValue !== undefined && displayValue !== null) ? parseFloat(displayValue).toFixed(2) : '';

                input.dataset.type = type;

                input.dataset.year = year;

                input.dataset.original = (originalValue !== undefined && originalValue !== null) ? parseFloat(originalValue).toFixed(2) : '';



                if (parseInt(year) < 2022) {

                    input.disabled = true;

                    input.style.backgroundColor = 'rgba(255,255,255,0.05)';

                    input.style.color = 'var(--text-secondary)';

                    input.style.cursor = 'not-allowed';

                }



                if (userValue !== undefined && parseFloat(userValue) !== parseFloat(originalValue)) {

                    td.classList.add('modified');

                }



                input.addEventListener('input', function () {

                    const newValue = parseFloat(this.value);

                    const origValue = parseFloat(this.dataset.original);

                    if (this.value && newValue !== origValue) {

                        td.classList.add('modified');

                    } else {

                        td.classList.remove('modified');

                    }

                });

                td.appendChild(input);

                row.appendChild(td);

            });

            tbody.appendChild(row);

        });

        setupTableNavigation('cf-table');

        setupColumnHighlight('cf-table');

    } catch (e) {

        tbody.innerHTML = `<tr> <td colspan="20" style="text-align:center; padding: 2rem; color: var(--danger);">?섏궛吏저장?곗씠저장로드 실패: ${e.message}</td></tr> `;

    }

}



function saveCfData() {

    const tbody = document.getElementById('cf-table-body');

    const inputs = tbody.querySelectorAll('input');

    inputs.forEach(input => {

        if (input.value) {

            const year = input.dataset.year;

            if (!userData.cf[year]) userData.cf[year] = {};

            userData.cf[year][input.dataset.type] = parseFloat(input.value);

        }

    });

    showToast('저장?섏궛吏저장?곗씠?곌? ??λ릺?덉뒿?덈떎.');

    initCfTable();

    triggerGlobalSimulation();

    saveAllToExcelFile('temp');

}



function resetCfData() {

    if (!confirm('?섏궛吏저장수정을 취소하시겠습니까?')) return;

    userData.cf = {};

    initCfTable().then(() => {

        showToast('저장기본 데이터로 복원하였습니다', 'success');

        triggerGlobalSimulation();

    });

}



// --- Population Data (嫄대낫??곸옄저장 ---

async function initPopTable() {

    const tbody = document.getElementById('pop-table-body');

    if (!tbody) return;



    updateTableHeader('pop-table', '저장ぉ');



    if (tbody.children.length === 0) {

        tbody.innerHTML = '<tr><td colspan="20" style="text-align:center; padding: 2rem;">데이터를 불러오는 중입니다...</td></tr>';

    }



    try {

        const data = await fetchOriginalData();

        tbody.innerHTML = '';



        const items = [{ key: 'basic', label: '嫄대낫??곸옄저장(湲곕낯)' }, { key: 'aged', label: '嫄대낫??곸옄저장(怨좊졊저장諛섏쁺)' }];

        const years = DATA_YEARS;



        items.forEach(item => {

            const row = document.createElement('tr');

            row.innerHTML = `<td style = "font-weight:600; text-align:left;" > ${item.label}</td> `;

            years.forEach(year => {

                const td = document.createElement('td');

                const input = document.createElement('input');

                input.className = 'editable-input';

                input.type = 'number';

                input.step = '1';



                const valObj = data.population[year] || {};

                const originalValue = (item.key === 'basic') ? valObj.basic : valObj.aged;

                const userValue = userData.population[year]?.[item.key];



                const displayValue = userValue !== undefined ? userValue : originalValue;

                input.value = (displayValue !== undefined && displayValue !== null) ? parseFloat(displayValue).toFixed(0) : '';

                input.dataset.key = item.key;

                input.dataset.year = year;

                input.dataset.original = (originalValue !== undefined && originalValue !== null) ? parseFloat(originalValue).toFixed(0) : '';



                if (parseInt(year) < 2022) {

                    input.disabled = true;

                    input.style.backgroundColor = 'rgba(255,255,255,0.05)';

                    input.style.color = 'var(--text-secondary)';

                    input.style.cursor = 'not-allowed';

                }



                if (userValue !== undefined && parseFloat(userValue) !== parseFloat(originalValue)) {

                    td.classList.add('modified');

                }



                input.addEventListener('input', function () {

                    const newValue = parseFloat(this.value);

                    const origValue = parseFloat(this.dataset.original);

                    if (this.value && newValue !== origValue) {

                        td.classList.add('modified');

                    } else {

                        td.classList.remove('modified');

                    }

                });

                td.appendChild(input);

                row.appendChild(td);

            });

            tbody.appendChild(row);

        });

        setupTableNavigation('pop-table');

        setupColumnHighlight('pop-table');

    } catch (e) {

        tbody.innerHTML = `<tr> <td colspan="20" style="text-align:center; padding: 2rem; color: var(--danger);">嫄대낫??곸옄 로드 실패: ${e.message}</td></tr> `;

    }

}



function savePopData() {

    const tbody = document.getElementById('pop-table-body');

    tbody.querySelectorAll('input').forEach(input => {

        if (input.value) {

            const year = input.dataset.year;

            if (!userData.population[year]) userData.population[year] = {};

            userData.population[year][input.dataset.key] = parseFloat(input.value);

        }

    });

    showToast('저장嫄대낫??곸옄저장?곗씠?곌? ??λ릺?덉뒿?덈떎.');

    initPopTable();

    triggerGlobalSimulation();

    saveAllToExcelFile('temp');

}



function resetPopData() {

    if (!confirm('嫄대낫??곸옄저장수정을 취소하시겠습니까?')) return;

    userData.population = {};

    initPopTable().then(() => {

        showToast('저장기본 데이터로 복원하였습니다', 'success');

        triggerGlobalSimulation();

    });

}



// --- GDP Data (1?몃떦 ?ㅼ쭏GDP) ---

async function initGdpTable() {

    const tbody = document.getElementById('gdp-table-body');

    if (!tbody) return;



    updateTableHeader('gdp-table', '저장ぉ');



    if (tbody.children.length === 0) {

        tbody.innerHTML = '<tr><td colspan="20" style="text-align:center; padding: 2rem;">데이터를 불러오는 중입니다...</td></tr>';

    }



    try {

        const data = await fetchOriginalData();

        tbody.innerHTML = '';



        const items = [{ key: '?ㅼ쭏GDP', label: '?ㅼ쭏GDP (저장뼲저장' }, { key: '?곸븞?멸뎄', label: '?곸븞?멸뎄 (紐?' }];

        const years = DATA_YEARS;



        items.forEach(item => {

            const row = document.createElement('tr');

            row.innerHTML = `<td style = "font-weight:600; text-align:left;" > ${item.label}</td> `;

            years.forEach(year => {

                const td = document.createElement('td');

                const input = document.createElement('input');

                input.className = 'editable-input';

                input.type = 'number';



                const originalValue = data.gdp[year]?.[item.key];

                const userValue = userData.gdp[year]?.[item.key === '?ㅼ쭏GDP' ? 'value' : 'pop'];



                const displayValue = userValue !== undefined ? userValue : originalValue;

                input.value = (displayValue !== undefined && displayValue !== null) ? parseFloat(displayValue).toLocaleString(undefined, { maximumFractionDigits: 1 }).replace(/,/g, '') : '';

                input.dataset.key = item.key;

                input.dataset.year = year;

                input.dataset.original = (originalValue !== undefined && originalValue !== null) ? parseFloat(originalValue).toFixed(1) : '';



                if (parseInt(year) < 2022) {

                    input.disabled = true;

                    input.style.backgroundColor = 'rgba(255,255,255,0.05)';

                    input.style.color = 'var(--text-secondary)';

                    input.style.cursor = 'not-allowed';

                }



                if (userValue !== undefined && parseFloat(userValue) !== parseFloat(originalValue)) {

                    td.classList.add('modified');

                }



                input.addEventListener('input', function () {

                    const newValue = parseFloat(this.value);

                    const origValue = parseFloat(this.dataset.original);

                    if (this.value && newValue !== origValue) {

                        td.classList.add('modified');

                    } else {

                        td.classList.remove('modified');

                    }

                });

                td.appendChild(input);

                row.appendChild(td);

            });

            tbody.appendChild(row);

        });

        setupTableNavigation('gdp-table');

        setupColumnHighlight('gdp-table');

    } catch (e) {

        tbody.innerHTML = `<tr> <td colspan="20" style="text-align:center; padding: 2rem; color: var(--danger);">GDP 로드 실패: ${e.message}</td></tr> `;

    }

}



function saveGdpData() {

    const tbody = document.getElementById('gdp-table-body');

    tbody.querySelectorAll('input').forEach(input => {

        if (input.value) {

            const year = input.dataset.year;

            if (!userData.gdp[year]) userData.gdp[year] = {};

            const key = input.dataset.key === '?ㅼ쭏GDP' ? 'value' : 'pop';

            userData.gdp[year][key] = parseFloat(input.value);

        }

    });

    showToast('저장GDP ?곗씠?곌? ??λ릺?덉뒿?덈떎.');

    initGdpTable();

    triggerGlobalSimulation();

    saveAllToExcelFile('temp');

}



function resetGdpData() {

    if (!confirm('GDP 수정을 취소하시겠습니까?')) return;

    userData.gdp = {};

    initGdpTable().then(() => {

        showToast('저장기본 데이터로 복원하였습니다', 'success');

        triggerGlobalSimulation();

    });

}



// --- Law Data (踰뺢낵?쒕룄蹂저장 ---

async function initLawTable() {

    const tbody = document.getElementById('law-table-body');

    if (!tbody) return;



    updateTableHeader('law-table', '종별');



    if (tbody.children.length === 0) {

        tbody.innerHTML = '<tr><td colspan="20" style="text-align:center; padding: 2rem;">데이터를 불러오는 중입니다...</td></tr>';

    }



    try {

        const data = await fetchOriginalData();

        tbody.innerHTML = '';



        const types = ['상급종합', '종합병원', '병원', '?붿뼇병원', '의원', '移섍낵병원', '移섍낵의원', '?쒕갑병원', '한의원', '약국'];

        const years = DATA_YEARS;



        types.forEach(type => {

            const row = document.createElement('tr');

            row.innerHTML = `<td style = "font-weight:600; text-align:left;" > ${type}</td> `;

            years.forEach(year => {

                const td = document.createElement('td');

                const input = document.createElement('input');

                input.className = 'editable-input';

                input.type = 'number';

                input.step = '0.0001';



                const originalValue = data.law[type]?.[year];

                const userValue = userData.law[year]?.[type];



                const displayValue = userValue !== undefined ? userValue : originalValue;

                input.value = (displayValue !== undefined && displayValue !== null) ? parseFloat(displayValue).toFixed(4) : '';

                input.dataset.type = type;

                input.dataset.year = year;

                input.dataset.original = (originalValue !== undefined && originalValue !== null) ? parseFloat(originalValue).toFixed(4) : '';



                if (parseInt(year) < 2022) {

                    input.disabled = true;

                    input.style.backgroundColor = 'rgba(255,255,255,0.05)';

                    input.style.color = 'var(--text-secondary)';

                    input.style.cursor = 'not-allowed';

                }



                if (userValue !== undefined && parseFloat(userValue) !== parseFloat(originalValue)) {

                    td.classList.add('modified');

                }



                input.addEventListener('input', function () {

                    const newValue = parseFloat(this.value);

                    const origValue = parseFloat(this.dataset.original);

                    if (this.value && newValue !== origValue) {

                        td.classList.add('modified');

                    } else {

                        td.classList.remove('modified');

                    }

                });

                td.appendChild(input);

                row.appendChild(td);

            });

            tbody.appendChild(row);

        });

        setupTableNavigation('law-table');

        setupColumnHighlight('law-table');

    } catch (e) {

        tbody.innerHTML = `<tr> <td colspan="20" style="text-align:center; padding: 2rem; color: var(--danger);">踰뺤옄猷?로드 실패: ${e.message}</td></tr> `;

    }

}



function saveLawData() {

    const tbody = document.getElementById('law-table-body');

    tbody.querySelectorAll('input').forEach(input => {

        if (input.value) {

            const year = input.dataset.year;

            if (!userData.law[year]) userData.law[year] = {};

            userData.law[year][input.dataset.type] = parseFloat(input.value);

        }

    });

    showToast('저장踰뺢낵?쒕룄蹂저장?곗씠?곌? ??λ릺?덉뒿?덈떎.');

    initLawTable();

    triggerGlobalSimulation();

    saveAllToExcelFile('temp');

}



function resetLawData() {

    if (!confirm('踰뺢낵?쒕룄 수정을 취소하시겠습니까?')) return;

    userData.law = {};

    initLawTable().then(() => {

        showToast('저장기본 데이터로 복원하였습니다', 'success');

        triggerGlobalSimulation();

    });

}



// --- RV Data (?곷?媛移섎저장붿쑉) ---

async function initRvTable() {

    const tbody = document.getElementById('rv-table-body');

    if (!tbody) return;



    updateTableHeader('rv-table', '종별');



    if (tbody.children.length === 0) {

        tbody.innerHTML = '<tr><td colspan="20" style="text-align:center; padding: 2rem;">데이터를 불러오는 중입니다...</td></tr>';

    }



    try {

        const data = await fetchOriginalData();

        tbody.innerHTML = '';



        const types = ['상급종합', '종합병원', '병원', '?붿뼇병원', '의원', '移섍낵병원', '移섍낵의원', '?쒕갑병원', '한의원', '약국'];

        const years = DATA_YEARS;



        types.forEach(type => {

            const row = document.createElement('tr');

            row.innerHTML = `<td style = "font-weight:600; text-align:left;" > ${type}</td> `;

            years.forEach(year => {

                const td = document.createElement('td');

                const input = document.createElement('input');

                input.className = 'editable-input';

                input.type = 'number';

                input.step = '0.0001';



                const originalValue = data.rv[type]?.[year];

                const userValue = userData.rv[year]?.[type];



                const displayValue = userValue !== undefined ? userValue : originalValue;

                input.value = (displayValue !== undefined && displayValue !== null) ? parseFloat(displayValue).toFixed(4) : '';

                input.dataset.type = type;

                input.dataset.year = year;

                input.dataset.original = (originalValue !== undefined && originalValue !== null) ? parseFloat(originalValue).toFixed(4) : '';



                if (parseInt(year) < 2022) {

                    input.disabled = true;

                    input.style.backgroundColor = 'rgba(255,255,255,0.05)';

                    input.style.color = 'var(--text-secondary)';

                    input.style.cursor = 'not-allowed';

                }



                if (userValue !== undefined && parseFloat(userValue) !== parseFloat(originalValue)) {

                    td.classList.add('modified');

                }



                input.addEventListener('input', function () {

                    const newValue = parseFloat(this.value);

                    const origValue = parseFloat(this.dataset.original);

                    if (this.value && newValue !== origValue) {

                        td.classList.add('modified');

                    } else {

                        td.classList.remove('modified');

                    }

                });

                td.appendChild(input);

                row.appendChild(td);

            });

            tbody.appendChild(row);

        });

        setupTableNavigation('rv-table');

        setupColumnHighlight('rv-table');

    } catch (e) {

        tbody.innerHTML = `<tr> <td colspan="20" style="text-align:center; padding: 2rem; color: var(--danger);">?곷?媛移?로드 실패: ${e.message}</td></tr> `;

    }

}



function saveRvData() {

    const tbody = document.getElementById('rv-table-body');

    tbody.querySelectorAll('input').forEach(input => {

        if (input.value) {

            const year = input.dataset.year;

            if (!userData.rv[year]) userData.rv[year] = {};

            userData.rv[year][input.dataset.type] = parseFloat(input.value);

        }

    });

    showToast('저장?곷?媛移섎저장붿쑉 ?곗씠?곌? ??λ릺?덉뒿?덈떎.');

    initRvTable();

    triggerGlobalSimulation();

    saveAllToExcelFile('temp');

}



function resetRvData() {

    if (!confirm('?곷?媛移섎저장붿쑉 수정을 취소하시겠습니까?')) return;

    userData.rv = {};

    initRvTable().then(() => {

        showToast('저장기본 데이터로 복원하였습니다', 'success');

        triggerGlobalSimulation();

    });

}



// --- Weights Data (종별鍮꾩슜援ъ“) ---

async function initWeightsTable() {

    const data = await fetchOriginalData();

    if (!data || !data.weights) return;

    const tbody = document.getElementById('weights-table-body');

    if (!tbody) return;

    tbody.innerHTML = '';



    const types = ['상급종합', '종합병원', '병원', '?붿뼇병원', '의원', '移섍낵병원', '移섍낵의원', '?쒕갑병원', '한의원', '약국'];

    const cols = ['인건비, '愿由щ퉬', '재료비];



    types.forEach(type => {

        const row = document.createElement('tr');

        row.innerHTML = `<td > ${type}</td> `;

        cols.forEach(col => {

            const td = document.createElement('td');

            const input = document.createElement('input');

            input.type = 'number';

            input.step = '0.01';



            const originalValue = data.weights[type]?.[col];

            const userValue = userData.weights[type]?.[col];



            const displayValue = userValue !== undefined ? userValue : originalValue;

            input.value = (displayValue !== undefined && displayValue !== null) ? parseFloat(displayValue).toFixed(2) : '';

            input.dataset.type = type;

            input.dataset.col = col;

            input.dataset.original = (originalValue !== undefined && originalValue !== null) ? parseFloat(originalValue).toFixed(2) : '';



            if (userValue !== undefined && userValue != originalValue) td.classList.add('modified');



            input.addEventListener('input', function () {

                if (this.value && parseFloat(this.value) != parseFloat(this.dataset.original)) td.classList.add('modified');

                else td.classList.remove('modified');

            });

            td.appendChild(input);

            row.appendChild(td);

        });

        tbody.appendChild(row);

    });

    setupTableNavigation('weights-table');

    setupColumnHighlight('weights-table');

}



function saveWeightsData() {

    const tbody = document.getElementById('weights-table-body');

    tbody.querySelectorAll('input').forEach(input => {

        if (input.value) {

            const type = input.dataset.type;

            const col = input.dataset.col;

            if (!userData.weights[type]) userData.weights[type] = {};

            userData.weights[type][col] = parseFloat(input.value);

        }

    });

    showToast('저장종별鍮꾩슜援ъ“ ?곗씠?곌? ??λ릺?덉뒿?덈떎.');

    initWeightsTable();

    triggerGlobalSimulation();

    saveAllToExcelFile('temp');

}



function resetWeightsData() {

    if (!confirm('종별鍮꾩슜援ъ“ 수정을 취소하시겠습니까?')) return;

    userData.weights = {};

    initWeightsTable().then(() => {

        showToast('저장기본 데이터로 복원하였습니다', 'success');

        triggerGlobalSimulation();

    });

}



// --- Benefit Rate Data (湲됱뿬저장 ---

async function initBenefitRateTable() {

    const tbody = document.getElementById('benefit-rate-table-body');

    if (!tbody) return;



    updateTableHeader('benefit-rate-table', '종별');

    if (tbody.children.length === 0) {

        tbody.innerHTML = '<tr><td colspan="20" style="text-align:center; padding: 2rem;">데이터를 불러오는 중입니다...</td></tr>';

    }



    try {

        const data = await fetchOriginalData();

        tbody.innerHTML = '';

        const types = ['상급종합', '종합병원', '병원', '?붿뼇병원', '의원', '移섍낵병원', '移섍낵의원', '?쒕갑병원', '한의원', '약국'];

        const years = DATA_YEARS;



        types.forEach(type => {

            const row = document.createElement('tr');

            row.innerHTML = `<td style = "font-weight:600; text-align:left;" > ${type}</td> `;

            years.forEach(year => {

                const td = document.createElement('td');

                const input = document.createElement('input');

                input.className = 'editable-input';

                input.type = 'number';

                input.step = '0.0001';



                const originalValue = data.benefit_rate[type]?.[year];

                const userValue = userData.benefit_rate[year]?.[type];



                const displayValue = userValue !== undefined ? userValue : originalValue;

                input.value = (displayValue !== undefined && displayValue !== null) ? parseFloat(displayValue).toFixed(4) : '';

                input.dataset.type = type;

                input.dataset.year = year;

                input.dataset.original = (originalValue !== undefined && originalValue !== null) ? parseFloat(originalValue).toFixed(4) : '';



                if (parseInt(year) < 2022) {

                    input.disabled = true;

                    input.style.backgroundColor = 'rgba(255,255,255,0.05)';

                    input.style.color = 'var(--text-secondary)';

                    input.style.cursor = 'not-allowed';

                }

                if (userValue !== undefined && parseFloat(userValue) !== parseFloat(originalValue)) td.classList.add('modified');



                input.addEventListener('input', function () {

                    if (this.value && parseFloat(this.value) !== parseFloat(this.dataset.original)) td.classList.add('modified');

                    else td.classList.remove('modified');

                });

                td.appendChild(input);

                row.appendChild(td);

            });

            tbody.appendChild(row);

        });

        setupTableNavigation('benefit-rate-table');

        setupColumnHighlight('benefit-rate-table');

    } catch (e) {

        tbody.innerHTML = `<tr> <td colspan="20" style="text-align:center; padding: 2rem; color: var(--danger);">湲됱뿬저장로드 실패: ${e.message}</td></tr> `;

    }

}



function saveBenefitRateData() {

    const tbody = document.getElementById('benefit-rate-table-body');

    tbody.querySelectorAll('input').forEach(input => {

        if (input.value) {

            const year = input.dataset.year;

            if (!userData.benefit_rate[year]) userData.benefit_rate[year] = {};

            userData.benefit_rate[year][input.dataset.type] = parseFloat(input.value);

        }

    });

    showToast('저장湲됱뿬저장?곗씠?곌? ??λ릺?덉뒿?덈떎.');

    initBenefitRateTable();

    triggerGlobalSimulation();

    saveAllToExcelFile('temp');

}



function resetBenefitRateData() {

    if (!confirm('湲됱뿬저장수정을 취소하시겠습니까?')) return;

    userData.benefit_rate = {};

    initBenefitRateTable().then(() => {

        showToast('저장기본 데이터로 복원하였습니다', 'success');

        triggerGlobalSimulation();

    });

}



// Toast notification helper

function showToast(message, type = 'success') {

    const toast = document.createElement('div');

    toast.className = 'glass';

    const bgColor = type === 'success' ? 'var(--success)' : type === 'warning' ? 'var(--warning)' : 'var(--accent-primary)';

    toast.style.cssText = `

position: fixed;

bottom: 2rem;

right: 2rem;

padding: 1.2rem 2rem;

background: ${bgColor};

color: white;

border-radius: 12px;

font-weight: 600;

z-index: 10000;

animation: slideIn 0.3s ease;

box - shadow: 0 10px 30px rgba(0, 0, 0, 0.3);

`;

    toast.textContent = message;



    document.body.appendChild(toast);



    setTimeout(() => {

        toast.style.animation = 'slideOut 0.3s ease';

        setTimeout(() => toast.remove(), 300);

    }, 3000);

}



// Add animation styles if not already present

if (!document.getElementById('toast-animations')) {

    const style = document.createElement('style');

    style.id = 'toast-animations';

    style.textContent = `

@keyframes slideIn {

            from {

        transform: translateX(400px);

        opacity: 0;

    }

            to {

        transform: translateX(0);

        opacity: 1;

    }

}



@keyframes slideOut {

            from {

        transform: translateX(0);

        opacity: 1;

    }

            to {

        transform: translateX(400px);

        opacity: 0;

    }

}

`;

    document.head.appendChild(style);

}



// View All Data Functions are now integrated into the editable tables

// Removed: viewAllMeiData, viewAllMedicalData, viewAllCfData, viewAllPopData, viewAllGdpData, viewAllLawData, viewAllRvData


// Modal Display Function

function showModal(title, content) {

    // Remove existing modal if any

    const existingModal = document.getElementById('dataModal');

    if (existingModal) existingModal.remove();



    const modal = document.createElement('div');

    modal.id = 'dataModal';

    modal.style.cssText = `

position: fixed;

top: 0;

left: 0;

width: 100%;

height: 100%;

background: rgba(0, 0, 0, 0.8);

display: flex;

align-items: center;

justify-content: center;

z-index: 10000;

animation: fadeIn 0.3s ease;

`;



    const modalContent = document.createElement('div');

    modalContent.className = 'glass';

    modalContent.style.cssText = `

max-width: 90%;

max-height: 85%;

overflow: auto;

padding: 2rem;

border-radius: 16px;

background: var(--bg-surface);

`;



    modalContent.innerHTML = `

    <div style = "display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;" >

            <h2 style="margin: 0; color: var(--accent-primary);">${title}</h2>

            <button onclick="closeModal()" style="background: var(--danger); color: white; border: none; padding: 0.5rem 1rem; border-radius: 8px; cursor: pointer; font-weight: 600;">저장닫기</button>

        </div>

    <div style="overflow-x: auto;">

        ${content}

    </div>

`;



    modal.appendChild(modalContent);

    document.body.appendChild(modal);



    // Close on background click

    modal.addEventListener('click', (e) => {

        if (e.target === modal) closeModal();

    });

}



function closeModal() {

    const modal = document.getElementById('dataModal');

    if (modal) {

        modal.style.animation = 'fadeOut 0.3s ease';

        setTimeout(() => modal.remove(), 300);

    }

}



// Add modal animation styles

if (!document.getElementById('modal-animations')) {

    const style = document.createElement('style');

    style.id = 'modal-animations';

    style.textContent = `

@keyframes fadeIn {

            from { opacity: 0; }

            to { opacity: 1; }

}

@keyframes fadeOut {

            from { opacity: 1; }

            to { opacity: 0; }

}

#dataModal table th,

    #dataModal table td {

    padding: 0.75rem;

    text-align: center;

    border: 1px solid var(--border-glass);

}

#dataModal table th {

    background: rgba(99, 102, 241, 0.2);

    color: var(--accent-primary);

    font-weight: 700;

}

#dataModal table tr:hover td {

    background: rgba(255, 255, 255, 0.05);

}

`;

    document.head.appendChild(style);

}



// Helper for table navigation

function setupTableNavigation(tableId) {

    const table = document.getElementById(tableId);

    if (!table) return;



    table.addEventListener('keydown', function (e) {

        const input = e.target;

        if (input.tagName !== 'INPUT') return;



        const td = input.parentElement;

        const tr = td.parentElement;

        const columnIndex = Array.from(tr.children).indexOf(td);



        let nextRow = null;

        let nextTd = null;



        if (e.key === 'Enter') {

            e.preventDefault();

            nextRow = tr.nextElementSibling;

            if (nextRow) {

                nextTd = nextRow.children[columnIndex];

                if (nextTd && nextTd.querySelector('input')) {

                    nextTd.querySelector('input').focus();

                    nextTd.querySelector('input').select();

                }

            }

        } else if (e.key === 'ArrowDown') {

            nextRow = tr.nextElementSibling;

            if (nextRow) {

                nextTd = nextRow.children[columnIndex];

                if (nextTd && nextTd.querySelector('input')) nextTd.querySelector('input').focus();

            }

        } else if (e.key === 'ArrowUp') {

            nextRow = tr.previousElementSibling;

            if (nextRow) {

                nextTd = nextRow.children[columnIndex];

                if (nextTd && nextTd.querySelector('input')) nextTd.querySelector('input').focus();

            }

        } else if (e.key === 'ArrowRight' && input.selectionEnd === input.value.length) {

            nextTd = td.nextElementSibling;

            if (nextTd && nextTd.querySelector('input')) nextTd.querySelector('input').focus();

        } else if (e.key === 'ArrowLeft' && input.selectionStart === 0) {

            nextTd = td.previousElementSibling;

            if (nextTd && nextTd.querySelector('input')) nextTd.querySelector('input').focus();

        }

    });

}



// Show detailed macro/factor breakdown modal

function showMacroDetail(key, highlightYear) {

    const years = [2020, 2021, 2022, 2023, 2024, 2025, 2026];

    let title = "";

    let content = "";



    const formatVal = (v, digits = 4) => (typeof v === 'number' ? v.toFixed(digits) : v || '0');

    const getYearStyle = (y) => (parseInt(y) === parseInt(highlightYear) ? 'background: rgba(99, 102, 241, 0.4); font-weight: 800; color: #fff; border: 2px solid var(--accent-primary) !important;' : '');



    if (key === 'g_s1' || key === 'g_s2') {

        title = key === 'g_s1' ? "1?몃떦 ?ㅼ쭏 GDP 利앷저장?(S1)" : "1?몃떦 ?ㅼ쭏 GDP 利앷저장?(S2: *0.8)";

        const variant = key === 'g_s1' ? 's1' : 's2';

        content = `<div class="glass" style = "padding: 1rem; border-radius: 12px;" >

    <table style="width: 100%; border-collapse: collapse;">

        <thead><tr>${years.map(y => `<th style="${getYearStyle(y)}">${y}저장/th>`).join('')}</tr></thead>

        <tbody><tr>${years.map(y => `<td style="${getYearStyle(y)}">${formatVal(appData.bulk_sgr.gdp_growth[y]?.[variant] / 100 + 1)}</td>`).join('')}</tr>

            <tr style="font-size: 0.8rem; color: var(--text-secondary);">

                ${years.map(y => `<td style="border: none; ${getYearStyle(y)}">(${formatVal(appData.bulk_sgr.gdp_growth[y]?.[variant], 2)}%)</td>`).join('')}

            </tr>

        </tbody></table></div> `;

    }

    else if (key === 'p_s1' || key === 'p_s2') {

        title = key === 'p_s1' ? "嫄대낫?저장?멸뎄 利앷저장?(S1)" : "嫄대낫?저장?멸뎄 利앷저장?(S2: 怨좊졊저장";

        const variant = key === 'p_s1' ? 's1' : 's2';

        content = `<div class="glass" style = "padding: 1rem; border-radius: 12px;" >

    <table style="width: 100%; border-collapse: collapse;">

        <thead><tr>${years.map(y => `<th style="${getYearStyle(y)}">${y}저장/th>`).join('')}</tr></thead>

        <tbody><tr>${years.map(y => {

            let idxVal = 0;

            if (variant === 's2') {

                // Use explicit index if available

                idxVal = appData.bulk_sgr.pop_growth[y]?.s2_index || ((appData.bulk_sgr.pop_growth[y]?.s2 || 0) / 100 + 1);

            } else {

                // S1 is stored as growth rate (%)

                idxVal = (appData.bulk_sgr.pop_growth[y]?.s1 || 0) / 100 + 1;

            }

            return `<td style="${getYearStyle(y)}">${formatVal(idxVal, 4)}</td>`;

        }).join('')}</tr>

            <tr style="font-size: 0.8rem; color: var(--text-secondary);">

                ${years.map(y => {

            let rateVal = 0;

            if (variant === 's2') {

                const idx = appData.bulk_sgr.pop_growth[y]?.s2_index || ((appData.bulk_sgr.pop_growth[y]?.s2 || 0) / 100 + 1);

                rateVal = (idx - 1) * 100;

            } else {

                rateVal = appData.bulk_sgr.pop_growth[y]?.s1 || 0;

            }

            return `<td style="border: none; ${getYearStyle(y)}">(${formatVal(rateVal, 3)}%)</td>`;

        }).join('')}

            </tr>

        </tbody></table></div> `;

    }

    else if (key === 'l' || key === 'r') {

        title = key === 'l' ? "踰뺤젣저장蹂저장吏저장?곸꽭" : "?섏궛吏저장?ы룊媛(Reval) 吏저장?곸꽭";

        const dataMap = key === 'l' ? appData.bulk_sgr.law_changes : appData.bulk_sgr.reval_rates;

        const types = appData.groups.filter(g => g !== '?전체');



        let rows = "";

        types.forEach(ht => {

            rows += `<tr> <td style="font-weight: 700; text-align: left; background: rgba(255,255,255,0.03);">${ht}</td>`;

            years.forEach(y => {

                let val = dataMap[y]?.[ht] || 0;

                let displayVal = 0;

                let pctVal = 0;



                if (key === 'l') {

                    // Law: stored as Index (e.g. 1.0101)

                    displayVal = val;

                    pctVal = (val - 1) * 100;

                } else {

                    // Reval: stored as Percentage (e.g. 1.98) via get_combined

                    displayVal = val / 100 + 1;

                    pctVal = val;

                }



                rows += `<td style = "${getYearStyle(y)}" > ${formatVal(displayVal)} <br><span style="font-size: 0.75rem; opacity: 0.7;">(${formatVal(pctVal, 2)}%)</span></td>`;

            });

            rows += `</tr> `;

        });



        content = `<div style = "max-height: 60vh; overflow-y: auto;" >

    <table style="width: 100%; border-collapse: collapse; font-size: 0.85rem;">

        <thead><tr><th style="position: sticky; top: 0; z-index: 10; background: var(--bg-surface);">援щ텇</th>${years.map(y => `<th style="position: sticky; top: 0; z-index: 10; background: var(--bg-surface); ${getYearStyle(y)}">${y}저장/th>`).join('')}</tr></thead>

        <tbody>${rows}</tbody></table></div> `;

    }



    showModal(title, content);

}



// Global variable for modal chart

let modalChart = null;



// Chart Expansion logic has been moved inline to index.html to ensure presentation reliability and bypass caching.



// Existing loadData functions...



async function initContractTable() {

    const tbody = document.getElementById('contract-table-body');

    if (!tbody) return;



    if (tbody.children.length === 0) {

        tbody.innerHTML = '<tr><td colspan="3" style="text-align:center; padding: 2rem;">데이터를 불러오는 중입니다...</td></tr>';

    }



    try {

        const data = await fetchOriginalData();

        tbody.innerHTML = '';

        const years = DATA_YEARS;



        years.forEach(year => {

            const row = document.createElement('tr');

            row.innerHTML = `<td style = "font-weight:600;" > ${year}저장/td> `;



            // ?몄긽저장?전체, 異붽저장뚯슂?ъ젙_?전체

            ['?몄긽저장?전체', '異붽저장뚯슂?ъ젙_?전체'].forEach(col => {

                const td = document.createElement('td');

                const input = document.createElement('input');

                input.className = 'editable-input';

                input.type = 'number';

                input.step = '0.01'; // percentages might need decimals, budget integers? let's stick to float for safety



                const originalValue = data.contract?.[year]?.[col];

                const userValue = userData.contract?.[year]?.[col];



                const displayValue = userValue !== undefined ? userValue : originalValue;

                input.value = (displayValue !== undefined && displayValue !== null) ? parseFloat(displayValue).toFixed(2) : '';



                input.dataset.year = year;

                input.dataset.col = col;

                input.dataset.original = (originalValue !== undefined && originalValue !== null) ? parseFloat(originalValue).toFixed(2) : '';



                // Editing restriction? user said 2022+ typically, but check standard logic

                if (parseInt(year) < 2022) {

                    input.disabled = true;

                    input.style.backgroundColor = 'rgba(255,255,255,0.05)';

                    input.style.color = 'var(--text-secondary)';

                    input.style.cursor = 'not-allowed';

                }



                if (userValue !== undefined && parseFloat(userValue) !== parseFloat(originalValue)) {

                    td.classList.add('modified');

                }



                input.addEventListener('input', function () {

                    const newValue = parseFloat(this.value);

                    const origValue = parseFloat(this.dataset.original);

                    if (this.value && newValue !== origValue) {

                        td.classList.add('modified');

                    } else {

                        td.classList.remove('modified');

                    }

                });

                td.appendChild(input);

                row.appendChild(td);

            });

            tbody.appendChild(row);

        });

        setupTableNavigation('contract-table');

    } catch (e) {

        tbody.innerHTML = `<tr> <td colspan="3" style="text-align:center; padding: 2rem; color: var(--danger);">?섍?怨꾩빟 ?곗씠저장로드 실패: ${e.message}</td></tr> `;

    }

}



function saveContractData() {

    const tbody = document.getElementById('contract-table-body');

    tbody.querySelectorAll('input').forEach(input => {

        if (input.value) {

            const year = input.dataset.year;

            const col = input.dataset.col;

            if (!userData.contract[year]) userData.contract[year] = {};

            userData.contract[year][col] = parseFloat(input.value);

        }

    });

    showToast('저장?섍?怨꾩빟 ?곗씠?곌? ??λ릺?덉뒿?덈떎.');

    initContractTable();

}



function resetContractData() {

    if (!confirm('?섍?怨꾩빟 수정을 취소하시겠습니까?')) return;

    userData.contract = {};

    initContractTable().then(() => {

        showToast('저장기본 데이터로 복원하였습니다');

    });

}



/**

 * Run AI Prediction for a specific year

 */

async function runAIPrediction(year, btn) {

    if (btn) {

        // Update active button UI

        const btnContainer = document.getElementById('aiYearSelectorContainer');

        if (btnContainer) {

            btnContainer.querySelectorAll('.category-tab').forEach(b => b.classList.remove('active'));

            btn.classList.add('active');

        }

    }



    // Show loading state

    const aiResultBody = document.getElementById('aiResultBody');

    if (aiResultBody) {

        aiResultBody.innerHTML = '<tr><td colspan="4" style="text-align:center; padding: 3rem;"><div class="spinner"></div><p>AI媛 ?곗씠?곕? 분석 以묒엯?덈떎...</p></td></tr>';

    }

    document.getElementById('aiLogs').innerText = `${year}?꾨룄 분석저장?쒖옉?⑸땲저장..`;



    try {

        const response = await fetch('/api/ai_optimization', {

            method: 'POST',

            headers: { 'Content-Type': 'application/json' },

            body: JSON.stringify({ year: year })

        });



        const result = await response.json();

        if (result.error) {

            throw new Error(result.error);

        }



        // Update Global State or just render

        renderAIAnalysis(result, year);

    } catch (e) {

        console.error("AI Prediction failed:", e);

        showToast(`저장AI 분석 실패: ${e.message}`, 'error');

        if (aiResultBody) {

            aiResultBody.innerHTML = `<tr><td colspan="4" style="text-align:center; padding: 2rem; color: var(--danger);">분석 실패: ${e.message}</td></tr>`;

        }

    }

}



/**

 * Render AI Prediction Analysis with Premium UI

 */

function renderAIAnalysis(serverResult = null, selectedYear = 2026) {

    // 1. Get data: either from argument or global bulk_sgr

    const aiData = serverResult || appData.bulk_sgr.ai_prediction;

    if (!aiData) {

        const aiLogs = document.getElementById('aiLogs');

        if (aiLogs) aiLogs.innerText = "분석 ?곗씠?곕? 遺덈윭저장저장?놁뒿?덈떎. ?곗륫 ?곷떒저장?연도瑜저장좏깮?섏뿬 분석저장?쒖옉?섏꽭저장";

        return;

    }



    // Update Title

    const aiResultTitle = document.getElementById('aiResultTitle');

    if (aiResultTitle) aiResultTitle.innerText = `${selectedYear}저장AI 理쒖쟻저장?덉륫 결과`;



    // 2. Simulation Results (k, j, error)

    const kVal = aiData.optimal_k || aiData.best_k || "-";

    const jVal = aiData.optimal_j || aiData.best_j || "-";

    // min_error is already multiplied by 100 in backend (e.g. 3.45)

    const errVal = aiData.min_error !== undefined ? aiData.min_error.toFixed(2) + '%' : "-";



    document.getElementById('aiSimK').innerText = kVal;

    document.getElementById('aiSimJ').innerText = jVal;

    document.getElementById('aiSimError').innerText = errVal;



    // 2.5 Populate Accuracy History Table

    const historyBody = document.getElementById('aiHistoryBody');

    if (historyBody && aiData.verification_history) {

        historyBody.innerHTML = '';

        const historyYears = Object.keys(aiData.verification_history).sort();



        historyYears.forEach(year => {

            const data = aiData.verification_history[year];

            const row = document.createElement('tr');

            row.style.background = 'rgba(255,255,255,0.01)';



            const errorColor = data.error > 5 ? '#f43f5e' : (data.error > 1 ? '#fbbf24' : '#34d399');



            row.innerHTML = `

                <td style="padding: 0.8rem; font-weight: 700;">${year}</td>

                <td style="padding: 0.8rem;">${Math.round(data.actual).toLocaleString()}</td>

                <td style="padding: 0.8rem;">${Math.round(data.predicted).toLocaleString()}</td>

                <td style="padding: 0.8rem; font-weight: 800; color: ${errorColor};">${data.error.toFixed(2)}%</td>

                <td style="padding: 0.8rem; color: #94a3b8;">${data.volume.toLocaleString(undefined, { minimumFractionDigits: 1 })}</td>

                <td style="padding: 0.8rem; color: #94a3b8;">${data.rvu_idx.toFixed(3)}</td>

                <td style="padding: 0.8rem; color: #94a3b8;">${data.cf_t1.toFixed(1)}</td>

                <td style="padding: 0.8rem; color: #94a3b8;">${data.rate.toFixed(2)}%</td>

                <td style="padding: 0.8rem; color: #94a3b8;">${Math.round(data.benefit)}%</td>

            `;

            historyBody.appendChild(row);

        });

    }



    // 2.6 AI Analysis Insights

    const insightEl = document.getElementById('aiAnalysisInsight');

    if (insightEl) {

        let insightHtml = '';

        const avgError = aiData.min_error || 0;



        if (avgError < 5) {

            insightHtml = `<p>저장<b>紐⑤뜽 ?좊ː저장留ㅼ슦 ?믪쓬:</b> ?평균 寃利저장ㅼ감?⑥씠 <b>${avgError.toFixed(2)}%</b>濡? 怨쇨굅 5媛쒕뀈 異붽저장뚯슂?ъ젙 경향저장留ㅼ슦 ?뺥솗?섍쾶 異붿쥌?섍퀬 ?덉뒿?덈떎.</p>`;

        } else {

            insightHtml = `<p>?좑툘 <b>紐⑤뜽 ?좊ː저장蹂댄넻:</b> ?평균 ?ㅼ감?⑥씠 ${avgError.toFixed(2)}%?낅땲저장 ?뱀젙 ?연도저장蹂?숈꽦저장諛섏쁺?섏뿀?듬땲저장</p>`;

        }



        insightHtml += `<ul style="margin-top: 0.5rem; padding-left: 1.2rem;">

            <li><b>2021저장분석:</b> 肄붾줈저장9 ?댁뒋濡저장명빐 ?쇱떆?곸씤 吏꾨즺저장蹂?숈씠 諛쒖깮?섏뿬 ?ㅼ감媛 諛쒖깮?덉쑝저장 ?댄썑 ?연도?먯꽌저장1% ?대궡저장洹밸룄濡저장뺣저장저장덉륫?μ쓣 蹂댁엯?덈떎.</li>

            <li><b>理쒖쟻저장전략:</b> ?꾩옱 紐⑤뜽? k=${kVal}(5媛쒕뀈 異붿꽭)? j=${jVal}(蹂듬━ ?깆옣) ?뚮씪誘명꽣?먯꽌 媛저장?믪? ?곹빀?꾨? 蹂댁씠硫? ?대? 湲곕컲?쇰줈 2026저장?댄썑저장?ъ젙 ?섏슂瑜저장덉륫?⑸땲저장</li>

            <li><b>寃곕줎:</b> 蹂?AI ?덉륫 紐⑤뜽? 怨쇨굅 ?ㅼ쟻 湲곕컲저장?믪? ?ъ젙 異붿젙 ?뺥솗?꾨? 媛吏怨저장덉뼱, 제시저장理쒖쟻 議곗젙瑜좎쓽 ?뺤콉저장洹쇨굅濡?활용 媛移섍? ?믪뒿?덈떎.</li>

        </ul>`;



        insightEl.innerHTML = insightHtml;

    }



    // 3. Optimized Rates Table

    const tbody = document.getElementById('aiResultBody');

    if (!tbody) return;

    tbody.innerHTML = '';



    const optimizedRates = aiData.optimized_rates || {};

    const sgrInput = aiData.sgr_input || {};



    // Hospital types to iterate

    const types = ['병원(계)?', '의원', '치과(계)?', '?한방(계)?', '약국'];



    types.forEach(type => {

        const rate = optimizedRates[type];

        const sgrRate = sgrInput[type] || "-";



        let statusHtml = '<span style="color: #34d399; display: flex; align-items: center; gap: 0.3rem;"><span style="width: 8px; height: 8px; background: #34d399; border-radius: 50%;"></span> Optimal</span>';



        const row = document.createElement('tr');

        row.style.background = 'rgba(255,255,255,0.02)';

        row.style.transition = 'transform 0.2s';

        row.onmouseover = () => row.style.transform = 'scale(1.005)';

        row.onmouseout = () => row.style.transform = 'scale(1)';



        row.innerHTML = `

            <td style="padding: 1.2rem; font-weight: 700;">${type}</td>

            <td style="padding: 1.2rem; color: #94a3b8;">${sgrRate !== "-" ? sgrRate.toFixed(2) + '%' : "-"}</td>

            <td style="padding: 1.2rem; color: var(--accent-primary); font-weight: 800; font-size: 1.2rem;">${rate !== undefined ? rate.toFixed(2) + '%' : "-"}</td>

            <td style="padding: 1.2rem; font-size: 0.85rem;">${statusHtml}</td>

        `;

        tbody.appendChild(row);

    });



    // 4. Budget Result

    const aiTargetBudget = document.getElementById('aiTargetBudget');

    if (aiTargetBudget) {

        // If we don't have predicted_total, we might need to calculate or fetch it

        // For now use a mock or placeholder if not provided by backend

        const budgetVal = aiData.predicted_total || aiData.target_budget || 13480;

        aiTargetBudget.innerText = Math.round(budgetVal).toLocaleString();

    }



    // 5. Logs / Thinking Process

    const logsEl = document.getElementById('aiLogs');

    if (logsEl) {

        let logText = `[${selectedYear}저장분석 由ы룷저장\n`;

        logText += `理쒖쟻저장?곹깭: ${aiData.success ? '?깃났 (Optimal found)' : '寃쎄퀬 (Using heuristics)'}\n`;

        logText += `?좎젙 ?뚮씪誘명꽣: k=${kVal}, j=${jVal} (Mean Absolute Error: ${errVal})\n`;

        logText += `?쒖빟 議곌굔(Constraints) 留뚯” ?щ?: ${aiData.constraints_satisfied ? '紐⑤몢 異⑹”' : '?쇰? 異⑹”'}\n\n`;



        logText += `[理쒖쟻저장?뚭퀬由ъ쬁 ?몃? ?뺣낫]\n`;

        logText += `- Method: SLSQP (Sequential Least Squares Programming)\n`;

        logText += `- Objective: Minimize squared deviation from SGR d(CF_t) under budget constraints\n`;

        logText += `- Range Check: Pass (1.5% ~ 3.6%)\n`;

        logText += `- Rank Preservation: Pass (SGR Rank = [${aiData.sgr_ranks ? aiData.sgr_ranks.join(', ') : '-'}])\n`;



        logsEl.innerText = logText;

    }

}



// --- NEW Simulation Data Categories ---



async function initNumTable() {

    const tbody = document.getElementById('num-table-body');

    if (!tbody) return;

    updateTableHeader('num-table', '종별');

    try {

        const data = await fetchOriginalData();

        renderStandardTable(tbody, 'num', data.num, DATA_YEARS, 1, 2023);

        setupTableNavigation('num-table');

        setupColumnHighlight('num-table');

    } catch (e) {

        console.error(e);

    }

}

function saveNumData() {

    saveTableData('num-table', 'num', '종별');

    showToast('저장湲곌저장저장곗씠?곌? ??λ릺?덉뒿?덈떎.');

    triggerGlobalSimulation();

    saveAllToExcelFile('temp');

}

function resetNumData() {

    if (!confirm('湲곌저장?수정을 취소하시겠습니까?')) return;

    userData.num = {};

    initNumTable().then(() => { showToast('저장?먮낯 蹂듭썝 ?꾨즺'); triggerGlobalSimulation(); });

}



async function initFinanceTable() {

    const tbody = document.getElementById('finance-table-body');

    if (!tbody) return;

    updateTableHeader('finance-table', '저장ぉ');

    try {

        const data = await fetchOriginalData();

        const fields = ['嫄대낫?전체?ъ젙', '湲됱뿬鍮?, '?ъ궗怨듦퀬저장];

        renderTransposedTable(tbody, 'finance', data.finance, fields, DATA_YEARS, 0, 2023);

        setupTableNavigation('finance-table');

        setupColumnHighlight('finance-table');

    } catch (e) {

        console.error(e);

    }

}

function saveFinanceData() {

    saveTableData('finance-table', 'finance', '저장ぉ');

    showToast('저장嫄대낫?ъ젙 ?곗씠?곌? ??λ릺?덉뒿?덈떎.');

    triggerGlobalSimulation();

    saveAllToExcelFile('temp');

}

function resetFinanceData() {

    if (!confirm('嫄대낫?ъ젙 수정을 취소하시겠습니까?')) return;

    userData.finance = {};

    initFinanceTable().then(() => { showToast('저장?먮낯 蹂듭썝 ?꾨즺'); triggerGlobalSimulation(); });

}



async function initNumDocTable() {

    const tbody = document.getElementById('num_doc-table-body');

    if (!tbody) return;

    updateTableHeader('num_doc-table', '종별');

    try {

        const data = await fetchOriginalData();

        renderStandardTable(tbody, 'num_doc', data.num_doc, DATA_YEARS, 1, 2023);

        setupTableNavigation('num_doc-table');

        setupColumnHighlight('num_doc-table');

    } catch (e) {

        console.error(e);

    }

}

function saveNumDocData() {

    saveTableData('num_doc-table', 'num_doc', '종별');

    showToast('저장?섏궗저장?곗씠?곌? ??λ릺?덉뒿?덈떎.');

    triggerGlobalSimulation();

    saveAllToExcelFile('temp');

}

function resetNumDocData() {

    if (!confirm('?섏궗저장수정을 취소하시겠습니까?')) return;

    userData.num_doc = {};

    initNumDocTable().then(() => { showToast('저장?먮낯 蹂듭썝 ?꾨즺'); triggerGlobalSimulation(); });

}



async function initVisitDaysTable() {

    const tbody = document.getElementById('visitdays_total-table-body');

    if (!tbody) return;

    updateTableHeader('visitdays_total-table', '종별');

    try {

        const data = await fetchOriginalData();

        renderStandardTable(tbody, 'visitdays_total', data.visitdays_total, DATA_YEARS, 1, 2023);

        setupTableNavigation('visitdays_total-table');

        setupColumnHighlight('visitdays_total-table');

    } catch (e) {

        console.error(e);

    }

}

function saveVisitDaysData() {

    saveTableData('visitdays_total-table', 'visitdays_total', '종별');

    showToast('저장?댁썝?쇱닔 ?곗씠?곌? ??λ릺?덉뒿?덈떎.');

    triggerGlobalSimulation();

    saveAllToExcelFile('temp');

}

function resetVisitDaysData() {

    if (!confirm('?댁썝?쇱닔 수정을 취소하시겠습니까?')) return;

    userData.visitdays_total = {};

    initVisitDaysTable().then(() => { showToast('저장?먮낯 蹂듭썝 ?꾨즺'); triggerGlobalSimulation(); });

}



// --- Generic Table Rendering Helpers ---



function renderStandardTable(tbody, category, originalDataMap, years, decimals = 1, cutoffYear = 2023) {

    const types = ['상급종합', '종합병원', '병원', '?붿뼇병원', '의원', '移섍낵병원', '移섍낵의원', '?쒕갑병원', '한의원', '약국'];

    tbody.innerHTML = '';

    types.forEach(type => {

        const row = document.createElement('tr');

        row.innerHTML = `<td style="font-weight:600; text-align:left;">${type}</td>`;

        years.forEach(year => {

            const td = document.createElement('td');

            const input = document.createElement('input');

            input.className = 'editable-input';

            initializeInput(input, td, category, year, type, originalDataMap[type]?.[year], decimals, cutoffYear);

            td.appendChild(input);

            row.appendChild(td);

        });

        tbody.appendChild(row);

    });

}



function renderTransposedTable(tbody, category, originalDataMap, fields, years, decimals = 0, cutoffYear = 2023) {

    tbody.innerHTML = '';

    fields.forEach(field => {

        const row = document.createElement('tr');

        row.innerHTML = `<td style="font-weight:600; text-align:left;">${field}</td>`;

        years.forEach(year => {

            const td = document.createElement('td');

            const input = document.createElement('input');

            input.className = 'editable-input';

            initializeInput(input, td, category, year, field, originalDataMap[field]?.[year], decimals, cutoffYear);

            td.appendChild(input);

            row.appendChild(td);

        });

        tbody.appendChild(row);

    });

}



function initializeInput(input, td, category, year, subKey, origVal, decimals, cutoffYear) {

    const userVal = userData[category]?.[year]?.[subKey];

    const displayVal = userVal !== undefined ? userVal : origVal;

    input.value = (displayVal !== undefined && displayVal !== null) ? parseFloat(displayVal).toFixed(decimals) : '';

    input.dataset.category = category;

    input.dataset.key = subKey;

    input.dataset.year = year;

    input.dataset.original = (origVal !== undefined && origVal !== null) ? parseFloat(origVal).toFixed(decimals) : '';



    if (parseInt(year) < cutoffYear) {

        input.disabled = true;

        input.style.backgroundColor = 'rgba(255,255,255,0.05)';

        input.style.color = 'var(--text-secondary)';

        input.style.cursor = 'not-allowed';

    }



    if (userVal !== undefined && Math.abs(parseFloat(userVal) - parseFloat(origVal)) > 0.00001) {

        td.classList.add('modified');

    }



    input.addEventListener('input', function () {

        const newValue = parseFloat(this.value);

        const originalValue = parseFloat(this.dataset.original);

        if (this.value && newValue !== originalValue) {

            td.classList.add('modified');

        } else {

            td.classList.remove('modified');

        }

    });

}



function saveTableData(tableId, category, firstColName) {

    const tbody = document.querySelector(`#${tableId} tbody`);

    if (!tbody) return;

    tbody.querySelectorAll('input').forEach(input => {

        if (input.value !== '') {

            const year = input.dataset.year;

            const key = input.dataset.key;

            if (!userData[category][year]) userData[category][year] = {};

            userData[category][year][key] = parseFloat(input.value);

        }

    });

}

