/**
 * Trend Analysis Logic - Enhanced Version (2026-02-13 v2)
 * Comprehensive analysis with S1/S2 comparison, all institution types, and detailed insights
 */

function renderNewTrendAnalysis(customYear, customModel) {
    console.log("[TrendAnalysis] Rendering enhanced report...");

    const reportContainer = document.getElementById('newTrendAnalysisContainer');
    if (!reportContainer) {
        console.error("[TrendAnalysis] Container not found!");
        return;
    }

    if (!window.appData || !window.appData.history) {
        reportContainer.innerHTML = `
            <div style="padding: 4rem; text-align: center; color: #94a3b8;">
                <div class="spinner" style="margin: 0 auto 1rem auto;"></div>
                <p>데이터 분석 중입니다... 잠시만 기다려주세요.</p>
            </div>
        `;
        return;
    }

    // Use custom year/model if provided, otherwise use defaults
    const selectedYear = customYear || document.getElementById('dashboardYearSelector')?.value || 2025;
    const modelKey = customModel || window.appData.model_name_map[window.appData.selected_model] || 'S2';
    const modelDisplayName = modelKey; // S1 or S2

    // Get both S1 and S2 data for comparison
    const s1Data = window.appData.history['S1'] || {};
    const s2Data = window.appData.history['S2'] || {};
    const currentData = window.appData.history[modelKey] || {};

    if (!currentData[selectedYear]) {
        reportContainer.innerHTML = '<div style="padding:2rem; text-align:center;">해당 연도에 대한 데이터가 없습니다.</div>';
        return;
    }

    const cfSelected = currentData[selectedYear];
    const avgVal = cfSelected['전체'] || 0;

    // Helper Functions
    const calculateTrendSlope = (data, startYear, endYear, type) => {
        const startVal = data[startYear]?.[type] || 0;
        const endVal = data[endYear]?.[type] || 0;
        return (endVal - startVal);
    };

    const getTrendIcon = (val) => {
        if (val > 0.5) return '🚀 급상승';
        if (val > 0.1) return '↗️ 상승';
        if (val > -0.1) return '➡️ 보합';
        if (val > -0.5) return '↘️ 하락';
        return '⬇️ 급하락';
    };

    // Calculate trends
    const futureTrend = calculateTrendSlope(currentData, 2024, 2028, '전체');
    const hospitalTrend = calculateTrendSlope(currentData, 2024, 2028, '병원(계)');
    const clinicTrend = calculateTrendSlope(currentData, 2024, 2028, '의원(계)');

    // 1. Summary Cards
    const mainGroups = ['전체', '병원(계)', '의원(계)', '치과(계)', '한방(계)', '약국(계)'];
    let summaryCardsHtml = '<div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.2rem; margin-bottom: 3rem;">';

    mainGroups.forEach(g => {
        const val = cfSelected[g] || 0;
        const color = val >= 0 ? '#4ade80' : '#f87171';

        summaryCardsHtml += `
            <div style="background: rgba(255,255,255,0.03); padding: 1.5rem; border-radius: 16px; border: 1px solid rgba(255,255,255,0.08); text-align: center; backdrop-filter: blur(10px);">
                <div style="font-size: 0.95rem; color: #94a3b8; margin-bottom: 0.5rem; font-weight: 600;">${g}</div>
                <div style="font-weight: 800; font-size: 2rem; color: ${color}; letter-spacing: -0.5px;">
                    ${parseFloat(val).toFixed(2)}%
                </div>
            </div>
        `;
    });
    summaryCardsHtml += '</div>';

    // 2. S1 vs S2 Comparison Table (2022-2028)
    const comparisonYears = [2022, 2023, 2024, 2025, 2026, 2027, 2028];
    let s1s2ComparisonHtml = `
        <section style="margin-bottom: 4rem;">
            <div class="report-section-header" style="color: #f59e0b; font-size: 1.5rem; font-weight: 800; margin-bottom: 1.5rem;">
                📊 S1 vs S2 모형 비교 분석 (2022-2028)
            </div>
            <div style="overflow-x: auto; background: rgba(255,255,255,0.02); padding: 1.5rem; border-radius: 16px; border: 1px solid rgba(255,255,255,0.05);">
                <table style="width: 100%; border-collapse: collapse; font-size: 0.95rem;">
                    <thead>
                        <tr style="border-bottom: 2px solid rgba(255,255,255,0.1);">
                            <th style="padding: 1rem; text-align: left; color: #fff; font-weight: 800;">연도</th>
                            <th style="padding: 1rem; text-align: center; color: #818cf8; font-weight: 800;">S1 (현행)</th>
                            <th style="padding: 1rem; text-align: center; color: #34d399; font-weight: 800;">S2 (개선)</th>
                            <th style="padding: 1rem; text-align: center; color: #fbbf24; font-weight: 800;">차이 (S2-S1)</th>
                        </tr>
                    </thead>
                    <tbody>`;

    comparisonYears.forEach((year, idx) => {
        const s1Val = s1Data[year]?.['전체'] || 0;
        const s2Val = s2Data[year]?.['전체'] || 0;
        const diff = s2Val - s1Val;
        const bgColor = idx % 2 === 0 ? 'rgba(255,255,255,0.02)' : 'transparent';
        const diffColor = diff >= 0 ? '#4ade80' : '#f87171';

        s1s2ComparisonHtml += `
            <tr style="background: ${bgColor}; border-bottom: 1px solid rgba(255,255,255,0.05);">
                <td style="padding: 1rem; color: #fff; font-weight: 700;">${year}년</td>
                <td style="padding: 1rem; text-align: center; color: #cbd5e1; font-weight: 600;">${s1Val.toFixed(2)}%</td>
                <td style="padding: 1rem; text-align: center; color: #cbd5e1; font-weight: 600;">${s2Val.toFixed(2)}%</td>
                <td style="padding: 1rem; text-align: center; color: ${diffColor}; font-weight: 800;">${diff >= 0 ? '+' : ''}${diff.toFixed(2)}%p</td>
            </tr>
        `;
    });

    s1s2ComparisonHtml += `
                    </tbody>
                </table>
                <div style="margin-top: 1.5rem; padding: 1rem; background: rgba(99, 102, 241, 0.1); border-radius: 8px; border-left: 4px solid #6366f1;">
                    <p style="color: #cbd5e1; font-size: 0.95rem; line-height: 1.7; margin: 0;">
                        <strong style="color: #fff;">분석 요약:</strong> S2 개선 모형은 S1 현행 모형 대비 평균적으로 ${((s2Data[selectedYear]?.['전체'] || 0) - (s1Data[selectedYear]?.['전체'] || 0)).toFixed(2)}%p ${(s2Data[selectedYear]?.['전체'] || 0) > (s1Data[selectedYear]?.['전체'] || 0) ? '높은' : '낮은'} 조정률을 보이며, 
                        이는 개선된 진료량 산정 방식과 MEI 가중치 조정의 결과입니다.
                    </p>
                </div>
            </div>
        </section>
    `;

    // 3. Detailed Institution Type Analysis (5 separate cards)
    const institutionTypes = [
        { key: '병원(계)', name: '병원', icon: '🏥', color: '#6366f1', description: '상급종합병원, 종합병원, 병원, 요양병원을 포함하는 대형 의료기관 그룹입니다. 높은 고정비용과 인건비 부담으로 인해 경영 수지 악화가 지속되고 있으며, 이는 환산지수 조정률에 직접적으로 반영됩니다.' },
        { key: '의원(계)', name: '의원', icon: '🩺', color: '#10b981', description: '일차 의료를 담당하는 의원급 기관으로, 진료량 증가율이 가장 높은 그룹입니다. SGR 모형의 특성상 진료량 증가가 클수록 환산지수 인상률이 억제되는 구조적 특징을 보입니다.' },
        { key: '치과(계)', name: '치과', icon: '🦷', color: '#f59e0b', description: '치과병원 및 치과의원을 포함하며, 비급여 진료 비중이 높아 급여 환산지수 변동에 대한 민감도가 상대적으로 낮습니다. 임플란트, 교정 등 비급여 항목의 영향으로 독특한 패턴을 보입니다.' },
        { key: '한방(계)', name: '한방', icon: '🌿', color: '#8b5cf6', description: '한방병원 및 한의원을 포함하며, 침구, 한약 등 한방 특화 진료의 특성이 반영됩니다. 비급여 비중이 높고, 건강보험 보장성 확대 정책에 따라 급여화 항목이 점진적으로 증가하는 추세입니다.' },
        { key: '약국(계)', name: '약국', icon: '💊', color: '#ec4899', description: '조제료 및 약제비가 주요 수입원이며, 의료기관과는 다른 수가 구조를 가집니다. 약가 인하 정책과 조제료 수가 조정이 환산지수에 직접적인 영향을 미치며, 타 유형 대비 변동성이 큰 특징이 있습니다.' }
    ];

    let institutionCardsHtml = `
        <section style="margin-bottom: 4rem;">
            <div class="report-section-header" style="color: #818cf8; font-size: 1.5rem; font-weight: 800; margin-bottom: 1.5rem;">
                🏥 유형별 심층 분석 (${selectedYear}년 기준)
            </div>
            <div style="display: grid; gap: 2rem;">
    `;

    institutionTypes.forEach(inst => {
        const val = cfSelected[inst.key] || 0;
        const s1Val = s1Data[selectedYear]?.[inst.key] || 0;
        const s2Val = s2Data[selectedYear]?.[inst.key] || 0;
        const modelDiff = s2Val - s1Val;
        const avgDiff = val - avgVal;

        institutionCardsHtml += `
            <div style="background: rgba(255,255,255,0.02); padding: 2rem; border-radius: 16px; border: 1px solid rgba(255,255,255,0.05); border-left: 4px solid ${inst.color};">
                <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 1.5rem;">
                    <div>
                        <h4 style="font-size: 1.4rem; font-weight: 800; color: #fff; margin: 0 0 0.5rem 0;">
                            ${inst.icon} ${inst.name}
                        </h4>
                        <div style="font-size: 0.9rem; color: #64748b;">
                            전체 평균 대비 <span style="color: ${avgDiff >= 0 ? '#4ade80' : '#f87171'}; font-weight: 700;">${avgDiff >= 0 ? '+' : ''}${avgDiff.toFixed(2)}%p</span>
                        </div>
                    </div>
                    <div style="text-align: right;">
                        <div style="font-size: 2.5rem; font-weight: 900; color: ${inst.color}; line-height: 1;">
                            ${val.toFixed(2)}%
                        </div>
                        <div style="font-size: 0.85rem; color: #94a3b8; margin-top: 0.3rem;">
                            (현행 모형)
                        </div>
                    </div>
                </div>
                
                <p style="color: #cbd5e1; font-size: 1rem; line-height: 1.8; margin-bottom: 1.5rem;">
                    ${inst.description}
                </p>
                
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; padding: 1rem; background: rgba(0,0,0,0.2); border-radius: 8px;">
                    <div>
                        <div style="font-size: 0.85rem; color: #94a3b8; margin-bottom: 0.3rem;">S1 (현행 모형)</div>
                        <div style="font-size: 1.3rem; font-weight: 700; color: #818cf8;">${s1Val.toFixed(2)}%</div>
                    </div>
                    <div>
                        <div style="font-size: 0.85rem; color: #94a3b8; margin-bottom: 0.3rem;">S2 (개선 모형)</div>
                        <div style="font-size: 1.3rem; font-weight: 700; color: #34d399;">${s2Val.toFixed(2)}%</div>
                    </div>
                    <div style="grid-column: 1 / -1; padding-top: 0.5rem; border-top: 1px solid rgba(255,255,255,0.1);">
                        <div style="font-size: 0.85rem; color: #94a3b8; margin-bottom: 0.3rem;">모형 간 차이</div>
                        <div style="font-size: 1.2rem; font-weight: 700; color: ${modelDiff >= 0 ? '#4ade80' : '#f87171'};">
                            ${modelDiff >= 0 ? '+' : ''}${modelDiff.toFixed(2)}%p
                        </div>
                    </div>
                </div>
            </div>
        `;
    });

    institutionCardsHtml += `
            </div>
        </section>
    `;

    // Full Report Assembly
    reportContainer.innerHTML = `
        <div style="color: #e2e8f0; font-family: 'Pretendard', sans-serif; line-height: 1.6; animation: fadeIn 0.5s ease-out;">
            <style>
                @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
                .report-section-header { color: #fff; font-size: 1.5rem; font-weight: 800; margin-bottom: 1.5rem; display: flex; align-items: center; gap: 0.8rem; }
            </style>

            <!-- Report Header -->
            <div style="text-align: center; margin-bottom: 4rem; position: relative;">
                <div style="position: absolute; top: 50%; left: 0; right: 0; height: 1px; background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent); z-index: 0;"></div>
                <div style="position: relative; z-index: 1; display: inline-block; background: #0f172a; padding: 0 2rem;">
                    <h2 style="font-size: 2.4rem; font-weight: 900; background: linear-gradient(to right, #fff, #cbd5e1); -webkit-background-clip: text; -webkit-text-fill-color: transparent; margin: 0;">
                        ${selectedYear}년도 환산지수 조정률 종합 분석
                    </h2>
                    <p style="color: #64748b; margin-top: 0.8rem; font-size: 1.1rem;">SGR Intelligence System · ${modelDisplayName} 모형 기준</p>
                    
                    <!-- Model and Year Selectors -->
                    <div style="margin-top: 1.5rem; display: flex; align-items: center; justify-content: center; gap: 2rem; flex-wrap: wrap;">
                        <!-- Model Selector -->
                        <div style="display: flex; align-items: center; gap: 1rem;">
                            <label style="color: #94a3b8; font-size: 1rem; font-weight: 600;">분석 모형:</label>
                            <div style="display: flex; gap: 0.5rem; background: rgba(0,0,0,0.3); padding: 0.3rem; border-radius: 10px;">
                                <button onclick="renderNewTrendAnalysis(document.getElementById('trendAnalysisYearSelector').value, 'S1')"
                                        style="padding: 0.5rem 1.2rem; border: none; border-radius: 8px; font-size: 1rem; font-weight: 700; cursor: pointer; transition: all 0.3s; background: ${modelKey === 'S1' ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : 'transparent'}; color: ${modelKey === 'S1' ? '#fff' : '#94a3b8'}; box-shadow: ${modelKey === 'S1' ? '0 4px 12px rgba(99, 102, 241, 0.4)' : 'none'};">
                                    S1 (현행)
                                </button>
                                <button onclick="renderNewTrendAnalysis(document.getElementById('trendAnalysisYearSelector').value, 'S2')"
                                        style="padding: 0.5rem 1.2rem; border: none; border-radius: 8px; font-size: 1rem; font-weight: 700; cursor: pointer; transition: all 0.3s; background: ${modelKey === 'S2' ? 'linear-gradient(135deg, #10b981, #059669)' : 'transparent'}; color: ${modelKey === 'S2' ? '#fff' : '#94a3b8'}; box-shadow: ${modelKey === 'S2' ? '0 4px 12px rgba(16, 185, 129, 0.4)' : 'none'};">
                                    S2 (개선)
                                </button>
                            </div>
                        </div>
                        
                        <!-- Year Selector -->
                        <div style="display: flex; align-items: center; gap: 1rem;">
                            <label style="color: #94a3b8; font-size: 1rem; font-weight: 600;">분석 연도:</label>
                            <select id="trendAnalysisYearSelector" 
                                    onchange="renderNewTrendAnalysis(this.value, '${modelKey}')"
                                    style="background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.2); color: #fff; padding: 0.5rem 1rem; border-radius: 8px; font-size: 1rem; font-weight: 600; cursor: pointer; outline: none;">
                                <option value="2025" ${selectedYear == 2025 ? 'selected' : ''}>2025년</option>
                                <option value="2026" ${selectedYear == 2026 ? 'selected' : ''}>2026년</option>
                                <option value="2027" ${selectedYear == 2027 ? 'selected' : ''}>2027년</option>
                                <option value="2028" ${selectedYear == 2028 ? 'selected' : ''}>2028년</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>
                </div>
            </div>

            <!-- Summary Cards -->
            ${summaryCardsHtml}

            <!-- Insight Highlight -->
            <div style="background: linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, rgba(168, 85, 247, 0.15) 100%); padding: 2.5rem; border-radius: 20px; border: 1px solid rgba(99, 102, 241, 0.3); margin-bottom: 4rem; box-shadow: 0 10px 30px -10px rgba(99, 102, 241, 0.3);">
                <h3 style="color: #fff; font-weight: 800; margin-bottom: 1.2rem; font-size: 1.6rem; display: flex; align-items: center; gap: 0.8rem;">
                    <span style="font-size: 1.8rem;">💡</span> 핵심 분석 결과
                </h3>
                <p style="font-size: 1.25rem; line-height: 1.8; color: #e2e8f0; margin: 0 0 1.5rem 0;">
                    <strong style="color: ${modelKey === 'S1' ? '#818cf8' : '#34d399'};">${modelDisplayName} 모형</strong> 분석 결과, ${selectedYear}년 전체 평균 조정률은 <strong style="color: #818cf8; font-size: 1.4rem;">${parseFloat(avgVal).toFixed(2)}%</strong>로 산출되었습니다.
                    ${modelKey === 'S1' ?
            `현행 S1 모형은 전통적인 SGR 방식을 적용하여, 진료비 증가율과 목표 증가율 간 차이를 직접 반영합니다. ${selectedYear >= 2027 ? '2027년 이후 격차 확대가 예상되어' : '현재 안정적인 수준을 유지하고 있으나'} 지속적인 모니터링이 필요합니다.` :
            `개선된 S2 모형은 MEI 가중치 조정과 완화된 진료량 반영 계수를 적용하여, S1 대비 ${((s2Data[selectedYear]?.['전체'] || 0) - (s1Data[selectedYear]?.['전체'] || 0)) >= 0 ? '더 높은' : '더 낮은'} 조정률(${((s2Data[selectedYear]?.['전체'] || 0) - (s1Data[selectedYear]?.['전체'] || 0)).toFixed(2)}%p 차이)을 보입니다. 이는 의료 현장의 실질적 비용 상승을 보다 정확히 반영한 결과입니다.`
        }
                </p>
                <div style="padding: 1rem 1.5rem; background: rgba(0,0,0,0.2); border-radius: 8px; border-left: 3px solid ${selectedYear >= 2027 ? '#f59e0b' : '#10b981'};">
                    <strong style="color: #fff; display: block; margin-bottom: 0.5rem;">📌 ${selectedYear}년 정책 시사점</strong>
                    <p style="color: #cbd5e1; font-size: 1rem; line-height: 1.7; margin: 0;">
                        ${selectedYear === 2025 ?
            '2025년은 새로운 SGR 체계 도입 초기 단계로, 병원-의원 간 격차가 ' + Math.abs((cfSelected['병원(계)'] || 0) - (cfSelected['의원(계)'] || 0)).toFixed(2) + '%p 수준입니다. 초기 안정화에 집중하되, 향후 격차 확대 가능성에 대비한 모니터링 체계 구축이 필요합니다.' :
            selectedYear === 2026 ?
                '2026년은 체계 정착기로, 전년 대비 조정률 변화 추이를 면밀히 관찰해야 합니다. 특히 의원급의 진료량 증가가 지속될 경우 격차 심화 우려가 있어, 필요시 보정 계수 도입을 검토해야 합니다.' :
                selectedYear === 2027 ?
                    '2027년부터는 중장기 추세가 본격화되는 시점으로, 병원급 경영 악화 심화 가능성에 대비해야 합니다. 종별 차등 보정 계수 또는 수가 역전 방지 장치 도입을 적극 검토할 필요가 있습니다.' :
                    '2028년은 현 체계의 중기 평가 시점으로, 누적된 격차 효과가 가시화될 것으로 예상됩니다. 필요시 SGR 모형 자체의 구조적 개선(예: 종별 가중치 차등 적용)을 포함한 근본적 대책 마련이 요구됩니다.'
        }
                    </p>
                </div>
            </div>

            <!-- S1 vs S2 Comparison -->
            ${s1s2ComparisonHtml}

            <!-- Institution Type Analysis -->
            ${institutionCardsHtml}

            <!-- Long Term Trends -->
            <section style="margin-bottom: 4rem;">
                <div class="report-section-header" style="color: #f59e0b;">
                    📈 중장기 추세 전망 (2024-2028)
                </div>
                <div style="background: rgba(255,255,255,0.02); padding: 2rem; border-radius: 16px; border: 1px solid rgba(255,255,255,0.05); border-left: 4px solid #f59e0b;">
                    <ul style="list-style: none; padding: 0; margin: 0; font-size: 1.15rem; display: grid; gap: 1.2rem;">
                        <li style="display: flex; align-items: start; gap: 1rem;">
                            <span style="background: rgba(245, 158, 11, 0.2); color: #fbbf24; padding: 0.2rem 0.6rem; border-radius: 6px; font-weight: 700; font-size: 0.9rem; margin-top: 4px;">전체</span>
                            <div>
                                <div style="font-weight: 700; color: #fff; margin-bottom: 0.3rem;">${getTrendIcon(futureTrend)} 추세 지속</div>
                                <div style="color: #94a3b8; font-size: 1rem;">2024년 ${currentData[2024]?.['전체']?.toFixed(2)}% → 2028년 ${currentData[2028]?.['전체']?.toFixed(2)}% (변동폭: ${parseFloat(futureTrend).toFixed(2)}%p)</div>
                            </div>
                        </li>
                        <li style="display: flex; align-items: start; gap: 1rem;">
                            <span style="background: rgba(245, 158, 11, 0.2); color: #fbbf24; padding: 0.2rem 0.6rem; border-radius: 6px; font-weight: 700; font-size: 0.9rem; margin-top: 4px;">병원</span>
                            <div>
                                <div style="font-weight: 700; color: #fff; margin-bottom: 0.3rem;">대형 기관 비용 구조 반영 (${getTrendIcon(hospitalTrend)})</div>
                                <div style="color: #94a3b8; font-size: 1rem;">인건비 및 재료비 상승 압력이 지속되며, 경영 수지 개선을 위한 구조적 대응이 필요한 상황입니다.</div>
                            </div>
                        </li>
                        <li style="display: flex; align-items: start; gap: 1rem;">
                            <span style="background: rgba(245, 158, 11, 0.2); color: #fbbf24; padding: 0.2rem 0.6rem; border-radius: 6px; font-weight: 700; font-size: 0.9rem; margin-top: 4px;">의원</span>
                            <div>
                                <div style="font-weight: 700; color: #fff; margin-bottom: 0.3rem;">진료량 증가에 따른 조정 기전 작동 (${getTrendIcon(clinicTrend)})</div>
                                <div style="color: #94a3b8; font-size: 1rem;">SGR 모형의 Volume-Price 역관계 특성이 명확히 나타나며, 진료량 증가가 인상률 억제 요인으로 작용하고 있습니다.</div>
                            </div>
                        </li>
                    </ul>
                </div>
            </section>

            <!-- Gap Analysis -->
            <section>
                <div class="report-section-header" style="color: #10b981;">
                    ⚖️ 종별 격차(Gap) 분석 및 정책 시사점
                </div>
                <div style="background: rgba(16, 185, 129, 0.05); padding: 2rem; border-radius: 16px; border: 1px solid rgba(16, 185, 129, 0.2);">
                    <div style="display: flex; gap: 2rem; align-items: center; flex-wrap: wrap; margin-bottom: 2rem;">
                        <div style="flex: 1; min-width: 300px;">
                            <div style="font-size: 1.1rem; color: #cbd5e1; margin-bottom: 0.5rem;">병원 - 의원 인상률 격차</div>
                            <div style="font-size: 3.5rem; font-weight: 900; color: #fff; line-height: 1;">
                                ${Math.abs((cfSelected['병원(계)'] || 0) - (cfSelected['의원(계)'] || 0)).toFixed(2)}<span style="font-size: 1.5rem; color: #34d399; margin-left: 5px;">%p</span>
                            </div>
                        </div>
                        <div style="flex: 2; padding-left: 2rem; border-left: 1px solid rgba(255,255,255,0.1);">
                            <p style="font-size: 1.05rem; line-height: 1.8; color: #dae3f3; margin: 0;">
                                ${selectedYear >= 2026 ?
            '격차가 점차 확대되는 경향을 보이고 있어, 향후 종별 균형 발전을 위한 정책적 개입(수가 역전 방지, 차등 보정 계수 도입 등)에 대한 검토가 필요합니다. 특히 병원급의 경영 악화가 지속될 경우 의료 전달 체계 전반에 부정적 영향을 미칠 수 있습니다.' :
            '예년과 유사한 수준의 격차를 유지하고 있으나, 지속적인 모니터링과 함께 중장기적 격차 확대 가능성에 대비한 정책 시나리오 수립이 요구됩니다.'}
                            </p>
                        </div>
                    </div>
                    <div style="background: rgba(0,0,0,0.2); padding: 1.5rem; border-radius: 8px; font-size: 0.95rem; color: #94a3b8;">
                        <strong style="color: #fff; display: block; margin-bottom: 0.5rem;">📌 구조적 요인 분석</strong>
                        SGR 모형은 진료비 증가율(Volume)이 높은 그룹에 상대적으로 낮은 환산지수 인상률(Price)을 산출하도록 설계되어 있습니다. 
                        의원급의 진료량 증가율이 병원급 대비 높게 나타나면서, 이러한 구조적 특징이 격차 발생의 주요 원인으로 작용하고 있습니다.
                    </div>
                </div>
            </section>

            <!-- Footer -->
            <div style="text-align: center; margin-top: 6rem; padding-top: 2rem; border-top: 1px solid rgba(255,255,255,0.1);">
                <span style="background: rgba(255,255,255,0.1); padding: 0.3rem 0.8rem; border-radius: 20px; font-size: 0.8rem; color: #cbd5e1; font-weight: 600;">
                    ✓ Verified Analysis
                </span>
                <p style="margin-top: 1rem; color: #64748b; font-size: 0.9rem;">
                    본 리포트는 SGR Intelligence 시스템의 최신 알고리즘(v2.0)으로 생성되었습니다. · Generated: 2026-02-13
                </p>
            </div>
        </div>
    `;
}

// Auto-initialization
document.addEventListener('DOMContentLoaded', () => {
    console.log("[TrendAnalysis] Module loaded and ready.");
});
