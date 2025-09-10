// Advanced Investment Calculator Application
class AdvancedInvestmentCalculator {
    constructor() {
        // Initialize data from application_data_json
        this.historicalData = {
            global_stocks: { average_return: 8.5, volatility: 15, worst_year: -37, best_year: 34 },
            us_stocks: { average_return: 10, volatility: 16, worst_year: -37, best_year: 37 },
            european_stocks: { average_return: 7.5, volatility: 18, worst_year: -45, best_year: 32 },
            conservative_portfolio: { average_return: 6.5, volatility: 10, worst_year: -18, best_year: 25 },
            bonds: { average_return: 4, volatility: 5, worst_year: -8, best_year: 15 }
        };
        
        this.defaultParams = {
            monthlyInvestment: 200,
            annualReturn: 7,
            years: 20,
            taxRate: 10,
            inflationRate: 2.5,
            initialInvestment: 0
        };

        this.charts = {};
        this.currentView = 'nominal';
        this.currentChartPeriod = 'yearly';
        this.activeTab = 'main';
        
        this.init();
    }
    
    init() {
        // Store reference globally for debugging
        window.calculator = this;
        
        this.setupTabs();
        this.bindEvents();
        this.initAllCharts();
        this.updateAllCalculations();
        this.setupThemeToggle();
    }
    
    setupTabs() {
        const tabBtns = document.querySelectorAll('.tab-btn');
        const mobileToggle = document.getElementById('mobile-tabs');
        const tabsContainer = document.querySelector('.tabs-container');
        
        tabBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const targetTab = btn.dataset.tab;
                console.log('Switching to tab:', targetTab); // Debug log
                this.switchTab(targetTab);
                
                // Hide mobile menu after selection
                if (window.innerWidth <= 768) {
                    tabsContainer?.classList.remove('show');
                }
            });
        });
        
        // Mobile tab toggle
        if (mobileToggle) {
            mobileToggle.addEventListener('click', (e) => {
                e.preventDefault();
                tabsContainer?.classList.toggle('show');
            });
        }
        
        // Close mobile menu on outside click
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.tabs-nav') && window.innerWidth <= 768) {
                tabsContainer?.classList.remove('show');
            }
        });
    }
    
    switchTab(tabName) {
        console.log('switchTab called with:', tabName); // Debug log
        
        // Update tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === tabName);
        });
        
        // Update tab content - hide all first
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
            content.style.display = 'none'; // Force hide
        });
        
        // Show the target tab
        const targetContent = document.getElementById(`${tabName}-tab`);
        if (targetContent) {
            targetContent.classList.add('active');
            targetContent.style.display = 'block'; // Force show
            console.log('Showing tab content:', `${tabName}-tab`); // Debug log
        } else {
            console.error('Tab content not found:', `${tabName}-tab`); // Debug log
        }
        
        this.activeTab = tabName;
        
        // Update charts when switching tabs
        setTimeout(() => {
            this.updateChartsForActiveTab();
        }, 150);
    }
    
    setupThemeToggle() {
        const themeToggle = document.getElementById('theme-toggle');
        if (!themeToggle) return;
        
        const currentTheme = localStorage.getItem('theme') || 'light';
        
        document.documentElement.setAttribute('data-color-scheme', currentTheme);
        themeToggle.textContent = currentTheme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode';
        
        themeToggle.addEventListener('click', () => {
            const newTheme = document.documentElement.getAttribute('data-color-scheme') === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-color-scheme', newTheme);
            localStorage.setItem('theme', newTheme);
            themeToggle.textContent = newTheme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode';
            
            // Update all charts with new theme colors
            setTimeout(() => this.updateAllCharts(), 100);
        });
    }
    
    bindEvents() {
        // Main calculator inputs
        this.bindInputSync('monthly-slider', 'monthly-investment');
        this.bindInputSync('return-slider', 'annual-return');
        this.bindInputSync('years-slider', 'investment-years');
        this.bindInputSync('initial-slider', 'initial-investment');
        this.bindInputSync('tax-slider', 'tax-rate');
        this.bindInputSync('inflation-slider', 'inflation-rate');
        
        // Action buttons
        const resetBtn = document.getElementById('reset-btn');
        const exportBtn = document.getElementById('export-btn');
        
        if (resetBtn) resetBtn.addEventListener('click', () => this.resetToDefaults());
        if (exportBtn) exportBtn.addEventListener('click', () => this.exportAnalysis());
        
        // Chart view toggles
        const nominalView = document.getElementById('nominal-view');
        const realView = document.getElementById('real-view');
        const yearlyChart = document.getElementById('yearly-chart');
        const monthlyChart = document.getElementById('monthly-chart');
        const logScale = document.getElementById('log-scale');
        
        if (nominalView) nominalView.addEventListener('click', () => this.setView('nominal'));
        if (realView) realView.addEventListener('click', () => this.setView('real'));
        if (yearlyChart) yearlyChart.addEventListener('click', () => this.setChartPeriod('yearly'));
        if (monthlyChart) monthlyChart.addEventListener('click', () => this.setChartPeriod('monthly'));
        if (logScale) logScale.addEventListener('change', () => this.updateMainChart());
        
        // Goal planning
        const calculateGoals = document.getElementById('calculate-goals');
        if (calculateGoals) calculateGoals.addEventListener('click', () => this.calculateGoals());
        
        // Scenario analysis
        const runScenarios = document.getElementById('run-scenarios');
        const monteCarlo = document.getElementById('monte-carlo');
        
        if (runScenarios) runScenarios.addEventListener('click', () => this.runAllScenarios());
        if (monteCarlo) monteCarlo.addEventListener('click', () => this.runMonteCarloSimulation());
        
        // Historical analysis
        const applyPreset = document.getElementById('apply-preset');
        const lumpSumVsDca = document.getElementById('lump-sum-vs-dca');
        const marketTiming = document.getElementById('market-timing');
        
        if (applyPreset) applyPreset.addEventListener('click', () => this.applyHistoricalPreset());
        if (lumpSumVsDca) lumpSumVsDca.addEventListener('click', () => this.compareLumpSumVsDCA());
        if (marketTiming) marketTiming.addEventListener('click', () => this.analyzeMarketTiming());
        
        // Advanced features
        const managementFee = document.getElementById('management-fee');
        const transactionFee = document.getElementById('transaction-fee');
        const stocksAllocation = document.getElementById('stocks-allocation');
        const bondsAllocation = document.getElementById('bonds-allocation');
        const cashAllocation = document.getElementById('cash-allocation');
        const ageBasedAllocation = document.getElementById('age-based-allocation');
        const rebalanceFreq = document.getElementById('rebalance-frequency');
        
        if (managementFee) managementFee.addEventListener('input', () => this.updateFeeImpact());
        if (transactionFee) transactionFee.addEventListener('input', () => this.updateFeeImpact());
        if (stocksAllocation) stocksAllocation.addEventListener('input', () => this.updateAllocation());
        if (bondsAllocation) bondsAllocation.addEventListener('input', () => this.updateAllocation());
        if (cashAllocation) cashAllocation.addEventListener('input', () => this.updateAllocation());
        if (ageBasedAllocation) ageBasedAllocation.addEventListener('click', () => this.applyAgeBasedAllocation());
        if (rebalanceFreq) rebalanceFreq.addEventListener('change', () => this.updateRebalancingImpact());
    }
    
    bindInputSync(sliderId, inputId) {
        const slider = document.getElementById(sliderId);
        const input = document.getElementById(inputId);
        
        if (!slider || !input) {
            console.warn(`Missing elements: ${sliderId} or ${inputId}`);
            return;
        }
        
        const updateCalculations = this.debounce(() => this.updateAllCalculations(), 100);
        
        // Slider updates input and calculations
        slider.addEventListener('input', (e) => {
            console.log('Slider changed:', sliderId, e.target.value); // Debug log
            input.value = e.target.value;
            updateCalculations();
        });
        
        // Also handle 'change' event for better compatibility
        slider.addEventListener('change', (e) => {
            console.log('Slider change event:', sliderId, e.target.value); // Debug log
            input.value = e.target.value;
            updateCalculations();
        });
        
        // Input updates slider and calculations
        input.addEventListener('input', (e) => {
            const value = parseFloat(e.target.value) || 0;
            const min = parseFloat(slider.min) || 0;
            const max = parseFloat(slider.max) || 100;
            
            // Clamp value within slider range
            const clampedValue = Math.max(min, Math.min(max, value));
            slider.value = clampedValue;
            
            updateCalculations();
        });
        
        input.addEventListener('change', (e) => {
            const value = parseFloat(e.target.value) || 0;
            const min = parseFloat(slider.min) || 0;
            const max = parseFloat(slider.max) || 100;
            
            const clampedValue = Math.max(min, Math.min(max, value));
            slider.value = clampedValue;
            updateCalculations();
        });
    }
    
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
    
    getCurrentInputs() {
        return {
            monthlyInvestment: parseFloat(document.getElementById('monthly-investment')?.value) || 0,
            annualReturn: parseFloat(document.getElementById('annual-return')?.value) || 0,
            years: parseInt(document.getElementById('investment-years')?.value) || 0,
            initialInvestment: parseFloat(document.getElementById('initial-investment')?.value) || 0,
            taxRate: parseFloat(document.getElementById('tax-rate')?.value) || 0,
            inflationRate: parseFloat(document.getElementById('inflation-rate')?.value) || 0
        };
    }
    
    calculateInvestment(params, options = {}) {
        const { monthlyInvestment, annualReturn, years, initialInvestment, taxRate, inflationRate } = params;
        const { managementFee = 0, volatility = 0, scenarioModifier = 0, crashYear = null } = options;
        
        const effectiveReturn = annualReturn + scenarioModifier - managementFee;
        const monthlyRate = effectiveReturn / 100 / 12;
        const inflationMonthlyRate = inflationRate / 100 / 12;
        const totalMonths = years * 12;
        
        let portfolioValue = initialInvestment;
        let realPortfolioValue = initialInvestment;
        const monthlyData = [];
        const yearlyData = [];
        
        // Calculate month by month
        for (let month = 1; month <= totalMonths; month++) {
            const currentYear = Math.ceil(month / 12);
            let currentReturn = monthlyRate;
            
            // Apply volatility if specified
            if (volatility > 0) {
                const randomFactor = this.generateNormalRandom() * (volatility / 100 / Math.sqrt(12));
                currentReturn += randomFactor;
            }
            
            // Apply market crash scenario
            if (crashYear && currentYear === crashYear) {
                if (month === crashYear * 12) {
                    currentReturn = -0.30; // 30% crash
                } else if (currentYear <= crashYear + 3) {
                    currentReturn *= 0.5; // Reduced returns during recovery
                }
            }
            
            portfolioValue = (portfolioValue + monthlyInvestment) * (1 + currentReturn);
            realPortfolioValue = (realPortfolioValue + monthlyInvestment) * (1 + currentReturn - inflationMonthlyRate);
            
            if (month % 12 === 0 || month === totalMonths) {
                const totalInvested = initialInvestment + (monthlyInvestment * month);
                const grossGains = portfolioValue - totalInvested;
                const taxOnGains = Math.max(0, grossGains * (taxRate / 100));
                const netGains = Math.max(0, grossGains - taxOnGains);
                const finalValueAfterTax = totalInvested + netGains;
                
                const realGrossGains = realPortfolioValue - totalInvested;
                const realNetGains = Math.max(0, realGrossGains - (realGrossGains * taxRate / 100));
                
                yearlyData.push({
                    year: currentYear,
                    portfolioValue: portfolioValue,
                    realPortfolioValue: realPortfolioValue,
                    totalInvested: totalInvested,
                    grossGains: grossGains,
                    realGrossGains: realGrossGains,
                    netGains: netGains,
                    realNetGains: realNetGains,
                    finalValueAfterTax: finalValueAfterTax
                });
            }
            
            if (this.currentChartPeriod === 'monthly') {
                const totalInvested = initialInvestment + (monthlyInvestment * month);
                monthlyData.push({
                    period: month,
                    portfolioValue: portfolioValue,
                    realPortfolioValue: realPortfolioValue,
                    totalInvested: totalInvested,
                    grossGains: Math.max(0, portfolioValue - totalInvested),
                    realGrossGains: Math.max(0, realPortfolioValue - totalInvested)
                });
            }
        }
        
        const finalData = yearlyData[yearlyData.length - 1];
        const totalInvested = initialInvestment + (monthlyInvestment * totalMonths);
        
        // Calculate effective returns
        const effectiveAnnualReturn = totalInvested > 0 ? 
            (Math.pow(finalData.finalValueAfterTax / totalInvested, 1 / years) - 1) * 100 : 0;
        const realReturn = effectiveAnnualReturn - inflationRate;
        
        // Calculate retirement income (4% rule)
        const monthlyIncome4Percent = (finalData.finalValueAfterTax * 0.04) / 12;
        
        return {
            finalPortfolioValue: portfolioValue,
            realFinalValue: realPortfolioValue,
            totalInvested: totalInvested,
            grossGains: finalData.grossGains,
            netGains: finalData.netGains,
            realNetGains: finalData.realNetGains,
            effectiveAnnualReturn: effectiveAnnualReturn,
            realReturn: realReturn,
            monthlyIncome4Percent: monthlyIncome4Percent,
            monthlyData: this.currentChartPeriod === 'monthly' ? monthlyData : yearlyData.map(d => ({
                period: d.year,
                portfolioValue: d.portfolioValue,
                realPortfolioValue: d.realPortfolioValue,
                totalInvested: d.totalInvested,
                grossGains: d.grossGains,
                realGrossGains: d.realGrossGains
            })),
            yearlyData: yearlyData
        };
    }
    
    generateNormalRandom() {
        // Box-Muller transformation for normal distribution
        let u = 0, v = 0;
        while(u === 0) u = Math.random(); // Converting [0,1) to (0,1)
        while(v === 0) v = Math.random();
        return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
    }
    
    updateAllCalculations() {
        const inputs = this.getCurrentInputs();
        const results = this.calculateInvestment(inputs);
        
        this.updateSummaryCards(results, inputs.years);
        this.updateMainChart(results);
        this.updateContributionsChart(results);
        this.updateFeeImpact();
    }
    
    updateSummaryCards(results, years) {
        this.updateElement('total-value-nominal', this.formatCurrency(results.finalPortfolioValue));
        this.updateElement('total-value-real', this.formatCurrency(results.realFinalValue));
        this.updateElement('total-invested', this.formatCurrency(results.totalInvested));
        this.updateElement('after-tax-gains', this.formatCurrency(results.netGains));
        this.updateElement('effective-return', this.formatPercentage(results.realReturn));
        this.updateElement('monthly-income', this.formatCurrency(results.monthlyIncome4Percent));
        this.updateElement('years-display', years);
    }
    
    initAllCharts() {
        this.initMainChart();
        this.initContributionsChart();
        this.initGoalChart();
        this.initScenarioChart();
        this.initRiskChart();
        this.initHistoricalChart();
        this.initAdvancedChart();
    }
    
    initMainChart() {
        const ctx = document.getElementById('main-chart');
        if (!ctx) return;
        
        this.charts.main = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [
                    {
                        label: 'Portfolio Value',
                        data: [],
                        borderColor: '#1FB8CD',
                        backgroundColor: 'rgba(31, 184, 205, 0.1)',
                        fill: false,
                        tension: 0.1,
                        borderWidth: 3
                    },
                    {
                        label: 'Money Invested',
                        data: [],
                        borderColor: '#FFC185',
                        backgroundColor: 'rgba(255, 193, 133, 0.1)',
                        fill: false,
                        tension: 0.1,
                        borderWidth: 2
                    },
                    {
                        label: 'Real Value (Inflation Adj.)',
                        data: [],
                        borderColor: '#B4413C',
                        backgroundColor: 'rgba(180, 65, 60, 0.1)',
                        fill: false,
                        tension: 0.1,
                        borderWidth: 2,
                        borderDash: [5, 5]
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    intersect: false,
                    mode: 'index'
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        type: 'linear',
                        ticks: {
                            callback: function(value) {
                                return '€' + (value / 1000).toFixed(0) + 'k';
                            }
                        }
                    }
                },
                plugins: {
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return context.dataset.label + ': €' + Math.round(context.parsed.y).toLocaleString();
                            }
                        }
                    },
                    legend: {
                        display: true,
                        position: 'bottom'
                    }
                }
            }
        });
    }
    
    initContributionsChart() {
        const ctx = document.getElementById('contributions-chart');
        if (!ctx) return;
        
        this.charts.contributions = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: [],
                datasets: [
                    {
                        label: 'Annual Contributions',
                        data: [],
                        backgroundColor: '#FFC185',
                        borderRadius: 4
                    },
                    {
                        label: 'Annual Gains',
                        data: [],
                        backgroundColor: '#1FB8CD',
                        borderRadius: 4
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: { stacked: true },
                    y: { 
                        stacked: true,
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return '€' + (value / 1000).toFixed(0) + 'k';
                            }
                        }
                    }
                },
                plugins: {
                    legend: { position: 'bottom' }
                }
            }
        });
    }
    
    initGoalChart() {
        const ctx = document.getElementById('goal-chart');
        if (!ctx) return;
        
        this.charts.goal = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [
                    {
                        label: 'Current Trajectory',
                        data: [],
                        borderColor: '#1FB8CD',
                        backgroundColor: 'rgba(31, 184, 205, 0.1)',
                        fill: false,
                        tension: 0.1
                    },
                    {
                        label: 'Goal Target',
                        data: [],
                        borderColor: '#B4413C',
                        backgroundColor: 'rgba(180, 65, 60, 0.1)',
                        fill: false,
                        borderDash: [5, 5]
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: 'bottom' } }
            }
        });
    }
    
    initScenarioChart() {
        const ctx = document.getElementById('scenario-chart');
        if (!ctx) return;
        
        this.charts.scenario = new Chart(ctx, {
            type: 'line',
            data: { labels: [], datasets: [] },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: 'bottom' } }
            }
        });
    }
    
    initRiskChart() {
        const ctx = document.getElementById('risk-chart');
        if (!ctx) return;
        
        this.charts.risk = new Chart(ctx, {
            type: 'bar',
            data: { labels: [], datasets: [] },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } }
            }
        });
    }
    
    initHistoricalChart() {
        const ctx = document.getElementById('historical-chart');
        if (!ctx) return;
        
        this.charts.historical = new Chart(ctx, {
            type: 'line',
            data: { labels: [], datasets: [] },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: 'bottom' } }
            }
        });
    }
    
    initAdvancedChart() {
        const ctx = document.getElementById('advanced-chart');
        if (!ctx) return;
        
        this.charts.advanced = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Stocks', 'Bonds', 'Cash'],
                datasets: [{
                    data: [70, 25, 5],
                    backgroundColor: ['#1FB8CD', '#FFC185', '#B4413C'],
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'bottom' }
                }
            }
        });
    }
    
    updateMainChart(results = null) {
        if (!this.charts.main || !results) {
            const inputs = this.getCurrentInputs();
            results = this.calculateInvestment(inputs);
        }
        
        const isLogScale = document.getElementById('log-scale')?.checked;
        const labels = results.monthlyData.map(d => 
            this.currentChartPeriod === 'monthly' ? `Month ${d.period}` : `Year ${d.period}`
        );
        
        const portfolioValues = results.monthlyData.map(d => 
            this.currentView === 'real' ? d.realPortfolioValue : d.portfolioValue
        );
        const totalInvested = results.monthlyData.map(d => d.totalInvested);
        const realValues = results.monthlyData.map(d => d.realPortfolioValue);
        
        this.charts.main.data.labels = labels;
        this.charts.main.data.datasets[0].data = portfolioValues;
        this.charts.main.data.datasets[1].data = totalInvested;
        this.charts.main.data.datasets[2].data = realValues;
        
        // Update y-axis scale type
        this.charts.main.options.scales.y.type = isLogScale ? 'logarithmic' : 'linear';
        
        this.charts.main.update('none');
    }
    
    updateContributionsChart(results = null) {
        if (!this.charts.contributions || !results) return;
        
        const contributions = [];
        const gains = [];
        const labels = [];
        
        let previousPortfolio = 0;
        results.yearlyData.forEach(data => {
            const annualGain = data.portfolioValue - previousPortfolio - (data.year === 1 ? 
                this.getCurrentInputs().monthlyInvestment * 12 + this.getCurrentInputs().initialInvestment :
                this.getCurrentInputs().monthlyInvestment * 12
            );
            
            contributions.push(this.getCurrentInputs().monthlyInvestment * 12);
            gains.push(Math.max(0, annualGain));
            labels.push(`Year ${data.year}`);
            
            previousPortfolio = data.portfolioValue;
        });
        
        this.charts.contributions.data.labels = labels;
        this.charts.contributions.data.datasets[0].data = contributions;
        this.charts.contributions.data.datasets[1].data = gains;
        this.charts.contributions.update('none');
    }
    
    setView(view) {
        this.currentView = view;
        
        const nominalBtn = document.getElementById('nominal-view');
        const realBtn = document.getElementById('real-view');
        
        if (nominalBtn) {
            nominalBtn.classList.toggle('btn--primary', view === 'nominal');
            nominalBtn.classList.toggle('btn--secondary', view !== 'nominal');
            nominalBtn.classList.toggle('active', view === 'nominal');
        }
        
        if (realBtn) {
            realBtn.classList.toggle('btn--primary', view === 'real');
            realBtn.classList.toggle('btn--secondary', view !== 'real');
            realBtn.classList.toggle('active', view === 'real');
        }
        
        this.updateMainChart();
    }
    
    setChartPeriod(period) {
        this.currentChartPeriod = period;
        
        const yearlyBtn = document.getElementById('yearly-chart');
        const monthlyBtn = document.getElementById('monthly-chart');
        
        if (yearlyBtn) {
            yearlyBtn.classList.toggle('btn--primary', period === 'yearly');
            yearlyBtn.classList.toggle('btn--secondary', period !== 'yearly');
            yearlyBtn.classList.toggle('active', period === 'yearly');
        }
        
        if (monthlyBtn) {
            monthlyBtn.classList.toggle('btn--primary', period === 'monthly');
            monthlyBtn.classList.toggle('btn--secondary', period !== 'monthly');
            monthlyBtn.classList.toggle('active', period === 'monthly');
        }
        
        this.updateAllCalculations();
    }
    
    calculateGoals() {
        const targetAmount = parseFloat(document.getElementById('target-amount')?.value) || 500000;
        const retirementAge = parseInt(document.getElementById('retirement-age')?.value) || 65;
        const currentAge = parseInt(document.getElementById('current-age')?.value) || 30;
        const yearsToRetirement = Math.max(1, retirementAge - currentAge);
        
        const inputs = this.getCurrentInputs();
        const monthlyRate = inputs.annualReturn / 100 / 12;
        const totalMonths = yearsToRetirement * 12;
        
        // Calculate required monthly investment
        const futureValueFactor = Math.pow(1 + monthlyRate, totalMonths);
        const annuityFactor = (futureValueFactor - 1) / monthlyRate;
        const requiredMonthly = (targetAmount - inputs.initialInvestment * futureValueFactor) / annuityFactor;
        
        // Calculate required return rate
        const currentTrajectory = this.calculateInvestment({
            ...inputs,
            years: yearsToRetirement
        });
        const requiredMultiplier = targetAmount / Math.max(1, inputs.initialInvestment);
        const requiredReturn = (Math.pow(requiredMultiplier, 1 / yearsToRetirement) - 1) * 100;
        
        // Calculate time to reach goal
        let timeToGoal = yearsToRetirement;
        if (currentTrajectory.finalPortfolioValue < targetAmount) {
            // Use logarithmic approximation for time calculation
            const monthlyPayment = inputs.monthlyInvestment;
            const rate = inputs.annualReturn / 100;
            if (rate > 0 && monthlyPayment > 0) {
                const timeInYears = Math.log((targetAmount * rate) / (monthlyPayment * 12) + 1) / Math.log(1 + rate);
                timeToGoal = Math.ceil(timeInYears);
            }
        }
        
        // Update goal cards
        this.updateElement('required-monthly', this.formatCurrency(Math.max(0, requiredMonthly)));
        this.updateElement('required-return', this.formatPercentage(Math.max(0, requiredReturn)));
        this.updateElement('time-to-goal', `${timeToGoal} years`);
        
        // Update withdrawal scenarios
        this.updateElement('withdrawal-3', this.formatCurrency((targetAmount * 0.03) / 12));
        this.updateElement('withdrawal-4', this.formatCurrency((targetAmount * 0.04) / 12));
        this.updateElement('withdrawal-5', this.formatCurrency((targetAmount * 0.05) / 12));
        
        // Update goal chart
        this.updateGoalChart(targetAmount, yearsToRetirement);
    }
    
    updateGoalChart(targetAmount, yearsToRetirement) {
        if (!this.charts.goal) return;
        
        const inputs = this.getCurrentInputs();
        const currentResults = this.calculateInvestment({
            ...inputs,
            years: yearsToRetirement
        });
        
        const labels = currentResults.yearlyData.map(d => `Year ${d.year}`);
        const currentTrajectory = currentResults.yearlyData.map(d => d.portfolioValue);
        const goalLine = new Array(yearsToRetirement).fill(targetAmount);
        
        this.charts.goal.data.labels = labels;
        this.charts.goal.data.datasets[0].data = currentTrajectory;
        this.charts.goal.data.datasets[1].data = goalLine;
        this.charts.goal.update('none');
    }
    
    runAllScenarios() {
        const inputs = this.getCurrentInputs();
        
        // Best case (+2%)
        const bestCase = this.calculateInvestment(inputs, { scenarioModifier: 2 });
        this.updateElement('best-case-result', this.formatCurrency(bestCase.finalPortfolioValue));
        
        // Most likely (base case)
        const likelyCase = this.calculateInvestment(inputs);
        this.updateElement('likely-case-result', this.formatCurrency(likelyCase.finalPortfolioValue));
        
        // Worst case (-2%)
        const worstCase = this.calculateInvestment(inputs, { scenarioModifier: -2 });
        this.updateElement('worst-case-result', this.formatCurrency(worstCase.finalPortfolioValue));
        
        // Market crash scenario
        const crashCase = this.calculateInvestment(inputs, { crashYear: 10 });
        this.updateElement('crash-scenario-result', this.formatCurrency(crashCase.finalPortfolioValue));
        
        // High inflation scenario
        const inflationCase = this.calculateInvestment({
            ...inputs,
            inflationRate: 5.0
        });
        this.updateElement('inflation-scenario-result', this.formatCurrency(inflationCase.realFinalValue));
        
        this.updateScenarioChart([bestCase, likelyCase, worstCase, crashCase]);
    }
    
    runMonteCarloSimulation() {
        const inputs = this.getCurrentInputs();
        const simulations = 500;
        const results = [];
        
        // Show loading state
        const button = document.getElementById('monte-carlo');
        if (button) {
            const originalText = button.textContent;
            button.textContent = 'Running simulation...';
            button.disabled = true;
            
            setTimeout(() => {
                for (let i = 0; i < simulations; i++) {
                    const result = this.calculateInvestment(inputs, { 
                        volatility: 15, // 15% annual volatility
                        scenarioModifier: 0
                    });
                    results.push(result.finalPortfolioValue);
                }
                
                results.sort((a, b) => a - b);
                const average = results.reduce((sum, val) => sum + val, 0) / results.length;
                const var5 = results[Math.floor(results.length * 0.05)];
                const expectedShortfall = results.slice(0, Math.floor(results.length * 0.05))
                    .reduce((sum, val) => sum + val, 0) / Math.floor(results.length * 0.05);
                
                const targetAmount = parseFloat(document.getElementById('target-amount')?.value) || 500000;
                const successCount = results.filter(r => r >= targetAmount).length;
                const successProbability = (successCount / simulations) * 100;
                
                // Update results
                this.updateElement('monte-carlo-result', this.formatCurrency(average));
                this.updateElement('success-probability', this.formatPercentage(successProbability));
                this.updateElement('var-5', this.formatCurrency(var5));
                this.updateElement('expected-shortfall', this.formatCurrency(expectedShortfall));
                
                // Update risk chart
                this.updateRiskChart(results);
                
                // Restore button
                button.textContent = originalText;
                button.disabled = false;
            }, 100);
        }
    }
    
    updateScenarioChart(scenarios) {
        if (!this.charts.scenario) return;
        
        const labels = scenarios[0].yearlyData.map(d => `Year ${d.year}`);
        const datasets = [
            {
                label: 'Best Case',
                data: scenarios[0].yearlyData.map(d => d.portfolioValue),
                borderColor: '#5D878F',
                backgroundColor: 'rgba(93, 135, 143, 0.1)',
                fill: false
            },
            {
                label: 'Most Likely',
                data: scenarios[1].yearlyData.map(d => d.portfolioValue),
                borderColor: '#1FB8CD',
                backgroundColor: 'rgba(31, 184, 205, 0.1)',
                fill: false
            },
            {
                label: 'Worst Case',
                data: scenarios[2].yearlyData.map(d => d.portfolioValue),
                borderColor: '#B4413C',
                backgroundColor: 'rgba(180, 65, 60, 0.1)',
                fill: false
            },
            {
                label: 'Market Crash',
                data: scenarios[3].yearlyData.map(d => d.portfolioValue),
                borderColor: '#DB4545',
                backgroundColor: 'rgba(219, 69, 69, 0.1)',
                fill: false,
                borderDash: [5, 5]
            }
        ];
        
        this.charts.scenario.data.labels = labels;
        this.charts.scenario.data.datasets = datasets;
        this.charts.scenario.update('none');
    }
    
    updateRiskChart(results) {
        if (!this.charts.risk) return;
        
        // Create histogram bins
        const min = Math.min(...results);
        const max = Math.max(...results);
        const binCount = 20;
        const binSize = (max - min) / binCount;
        const bins = Array(binCount).fill(0);
        const labels = [];
        
        for (let i = 0; i < binCount; i++) {
            const binStart = min + i * binSize;
            const binEnd = binStart + binSize;
            labels.push(`€${Math.round(binStart / 1000)}k-${Math.round(binEnd / 1000)}k`);
            
            results.forEach(result => {
                if (result >= binStart && result < binEnd) {
                    bins[i]++;
                }
            });
        }
        
        this.charts.risk.data.labels = labels;
        this.charts.risk.data.datasets = [{
            label: 'Frequency',
            data: bins,
            backgroundColor: '#1FB8CD',
            borderRadius: 4
        }];
        this.charts.risk.update('none');
    }
    
    applyHistoricalPreset() {
        const preset = document.getElementById('market-preset')?.value || 'global';
        const data = this.historicalData[preset + '_stocks'] || this.historicalData.global_stocks;
        
        // Update input values
        const returnInput = document.getElementById('annual-return');
        const returnSlider = document.getElementById('return-slider');
        
        if (returnInput) returnInput.value = data.average_return;
        if (returnSlider) returnSlider.value = data.average_return;
        
        // Update stats display
        this.updateElement('avg-return', this.formatPercentage(data.average_return));
        this.updateElement('volatility', this.formatPercentage(data.volatility));
        this.updateElement('best-year', `+${data.best_year}%`);
        this.updateElement('worst-year', `${data.worst_year}%`);
        
        this.updateAllCalculations();
    }
    
    compareLumpSumVsDCA() {
        const inputs = this.getCurrentInputs();
        const lumpSumAmount = inputs.monthlyInvestment * 12 * inputs.years + inputs.initialInvestment;
        
        // Lump sum invested at the beginning
        const lumpSumResult = this.calculateInvestment({
            ...inputs,
            monthlyInvestment: 0,
            initialInvestment: lumpSumAmount
        });
        
        // Dollar cost averaging (current approach)
        const dcaResult = this.calculateInvestment(inputs);
        
        const datasets = [
            {
                label: 'Lump Sum Investment',
                data: lumpSumResult.yearlyData.map(d => d.portfolioValue),
                borderColor: '#DB4545',
                backgroundColor: 'rgba(219, 69, 69, 0.1)',
                fill: false
            },
            {
                label: 'Dollar Cost Averaging',
                data: dcaResult.yearlyData.map(d => d.portfolioValue),
                borderColor: '#1FB8CD',
                backgroundColor: 'rgba(31, 184, 205, 0.1)',
                fill: false
            }
        ];
        
        if (this.charts.historical) {
            this.charts.historical.data.labels = dcaResult.yearlyData.map(d => `Year ${d.year}`);
            this.charts.historical.data.datasets = datasets;
            this.charts.historical.update('none');
        }
    }
    
    analyzeMarketTiming() {
        const inputs = this.getCurrentInputs();
        
        // Perfect timing (always buy at the low)
        const perfectTiming = this.calculateInvestment(inputs, { scenarioModifier: 3 });
        
        // Worst timing (always buy at the high)
        const worstTiming = this.calculateInvestment(inputs, { scenarioModifier: -3 });
        
        // Regular DCA
        const regularDCA = this.calculateInvestment(inputs);
        
        const datasets = [
            {
                label: 'Perfect Market Timing',
                data: perfectTiming.yearlyData.map(d => d.portfolioValue),
                borderColor: '#5D878F',
                backgroundColor: 'rgba(93, 135, 143, 0.1)',
                fill: false
            },
            {
                label: 'Regular Investment',
                data: regularDCA.yearlyData.map(d => d.portfolioValue),
                borderColor: '#1FB8CD',
                backgroundColor: 'rgba(31, 184, 205, 0.1)',
                fill: false
            },
            {
                label: 'Worst Market Timing',
                data: worstTiming.yearlyData.map(d => d.portfolioValue),
                borderColor: '#B4413C',
                backgroundColor: 'rgba(180, 65, 60, 0.1)',
                fill: false
            }
        ];
        
        if (this.charts.historical) {
            this.charts.historical.data.labels = regularDCA.yearlyData.map(d => `Year ${d.year}`);
            this.charts.historical.data.datasets = datasets;
            this.charts.historical.update('none');
        }
    }
    
    updateFeeImpact() {
        const inputs = this.getCurrentInputs();
        const managementFee = parseFloat(document.getElementById('management-fee')?.value) || 0;
        const transactionFee = parseFloat(document.getElementById('transaction-fee')?.value) || 0;
        
        const withoutFees = this.calculateInvestment(inputs);
        const withFees = this.calculateInvestment(inputs, { managementFee: managementFee });
        
        const totalTransactionFees = transactionFee * 12 * inputs.years; // Monthly transactions
        const totalManagementFees = (withoutFees.finalPortfolioValue - withFees.finalPortfolioValue);
        const totalFees = totalTransactionFees + totalManagementFees;
        const feeImpact = ((withoutFees.finalPortfolioValue - withFees.finalPortfolioValue + totalTransactionFees) / withoutFees.finalPortfolioValue) * 100;
        
        this.updateElement('total-fees', this.formatCurrency(totalFees));
        this.updateElement('portfolio-no-fees', this.formatCurrency(withoutFees.finalPortfolioValue));
        this.updateElement('fee-impact-percent', this.formatPercentage(feeImpact));
    }
    
    updateAllocation() {
        const stocksSlider = document.getElementById('stocks-allocation');
        const bondsSlider = document.getElementById('bonds-allocation');
        const cashSlider = document.getElementById('cash-allocation');
        
        if (!stocksSlider || !bondsSlider || !cashSlider) return;
        
        let stocks = parseInt(stocksSlider.value);
        let bonds = parseInt(bondsSlider.value);
        let cash = parseInt(cashSlider.value);
        
        // Normalize to 100%
        const total = stocks + bonds + cash;
        if (total !== 100) {
            const factor = 100 / total;
            stocks = Math.round(stocks * factor);
            bonds = Math.round(bonds * factor);
            cash = 100 - stocks - bonds;
            
            stocksSlider.value = stocks;
            bondsSlider.value = bonds;
            cashSlider.value = cash;
        }
        
        // Update display
        this.updateElement('stocks-percent', stocks);
        this.updateElement('bonds-percent', bonds);
        this.updateElement('cash-percent', cash);
        
        // Update advanced chart
        if (this.charts.advanced) {
            this.charts.advanced.data.datasets[0].data = [stocks, bonds, cash];
            this.charts.advanced.update('none');
        }
    }
    
    applyAgeBasedAllocation() {
        const currentAge = parseInt(document.getElementById('current-age')?.value) || 30;
        const stocksPercent = Math.max(20, Math.min(90, 120 - currentAge));
        const bondsPercent = Math.max(10, Math.min(60, currentAge - 20));
        const cashPercent = Math.max(0, 100 - stocksPercent - bondsPercent);
        
        const stocksSlider = document.getElementById('stocks-allocation');
        const bondsSlider = document.getElementById('bonds-allocation');
        const cashSlider = document.getElementById('cash-allocation');
        
        if (stocksSlider) stocksSlider.value = stocksPercent;
        if (bondsSlider) bondsSlider.value = bondsPercent;
        if (cashSlider) cashSlider.value = cashPercent;
        
        this.updateElement('age-suggestion', `${stocksPercent}% stocks, ${bondsPercent}% bonds, ${cashPercent}% cash`);
        this.updateAllocation();
    }
    
    updateRebalancingImpact() {
        const frequency = document.getElementById('rebalance-frequency')?.value;
        let benefit = 0;
        
        switch (frequency) {
            case 'quarterly': benefit = 0.3; break;
            case 'annually': benefit = 0.2; break;
            case 'threshold': benefit = 0.4; break;
            default: benefit = 0;
        }
        
        this.updateElement('rebalance-benefit', `+${benefit.toFixed(1)}%`);
    }
    
    updateChartsForActiveTab() {
        Object.values(this.charts).forEach(chart => {
            if (chart && chart.canvas && chart.canvas.offsetParent !== null) {
                chart.resize();
                chart.update('none');
            }
        });
    }
    
    updateAllCharts() {
        Object.values(this.charts).forEach(chart => {
            if (chart) {
                chart.update('none');
            }
        });
    }
    
    resetToDefaults() {
        Object.keys(this.defaultParams).forEach(key => {
            const inputId = this.getInputIdFromParam(key);
            const sliderId = this.getSliderIdFromParam(key);
            
            const input = document.getElementById(inputId);
            const slider = document.getElementById(sliderId);
            
            if (input) input.value = this.defaultParams[key];
            if (slider) slider.value = this.defaultParams[key];
        });
        
        this.updateAllCalculations();
    }
    
    getInputIdFromParam(param) {
        const mapping = {
            monthlyInvestment: 'monthly-investment',
            annualReturn: 'annual-return',
            years: 'investment-years',
            taxRate: 'tax-rate',
            inflationRate: 'inflation-rate',
            initialInvestment: 'initial-investment'
        };
        return mapping[param] || param;
    }
    
    getSliderIdFromParam(param) {
        const mapping = {
            monthlyInvestment: 'monthly-slider',
            annualReturn: 'return-slider',
            years: 'years-slider',
            taxRate: 'tax-slider',
            inflationRate: 'inflation-slider',
            initialInvestment: 'initial-slider'
        };
        return mapping[param] || param;
    }
    
    exportAnalysis() {
        const inputs = this.getCurrentInputs();
        const results = this.calculateInvestment(inputs);
        
        let content = '=== ADVANCED INVESTMENT ANALYSIS REPORT ===\n\n';
        content += `Generated on: ${new Date().toLocaleDateString()}\n\n`;
        
        content += '--- INVESTMENT PARAMETERS ---\n';
        content += `Monthly Investment: ${this.formatCurrency(inputs.monthlyInvestment)}\n`;
        content += `Initial Investment: ${this.formatCurrency(inputs.initialInvestment)}\n`;
        content += `Annual Return Rate: ${this.formatPercentage(inputs.annualReturn)}\n`;
        content += `Investment Period: ${inputs.years} years\n`;
        content += `Tax Rate on Gains: ${this.formatPercentage(inputs.taxRate)}\n`;
        content += `Inflation Rate: ${this.formatPercentage(inputs.inflationRate)}\n\n`;
        
        content += '--- SUMMARY RESULTS ---\n';
        content += `Final Portfolio Value (Nominal): ${this.formatCurrency(results.finalPortfolioValue)}\n`;
        content += `Final Portfolio Value (Real): ${this.formatCurrency(results.realFinalValue)}\n`;
        content += `Total Money Invested: ${this.formatCurrency(results.totalInvested)}\n`;
        content += `Net Gains (After Tax): ${this.formatCurrency(results.netGains)}\n`;
        content += `Effective Annual Return: ${this.formatPercentage(results.effectiveAnnualReturn)}\n`;
        content += `Real Annual Return: ${this.formatPercentage(results.realReturn)}\n`;
        content += `Monthly Income (4% Rule): ${this.formatCurrency(results.monthlyIncome4Percent)}\n\n`;
        
        content += '--- YEAR-BY-YEAR BREAKDOWN ---\n';
        content += 'Year,Portfolio Value,Real Value,Total Invested,Net Gains\n';
        results.yearlyData.forEach(data => {
            content += `${data.year},${data.portfolioValue.toFixed(2)},${data.realPortfolioValue.toFixed(2)},${data.totalInvested.toFixed(2)},${data.netGains.toFixed(2)}\n`;
        });
        
        const blob = new Blob([content], { type: 'text/plain' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `investment_analysis_${new Date().toISOString().split('T')[0]}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        
        // Show feedback
        const button = document.getElementById('export-btn');
        if (button) {
            const originalText = button.textContent;
            button.textContent = 'Exported!';
            setTimeout(() => { button.textContent = originalText; }, 2000);
        }
    }
    
    updateElement(id, value) {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = value;
        }
    }
    
    formatCurrency(amount) {
        return '€' + Math.round(amount).toLocaleString('en-US');
    }
    
    formatPercentage(percentage) {
        return percentage.toFixed(1) + '%';
    }
}

// Initialize the application when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new AdvancedInvestmentCalculator();
});

// Handle window resize for chart responsiveness
window.addEventListener('resize', () => {
    if (window.calculator && window.calculator.charts) {
        setTimeout(() => {
            window.calculator.updateChartsForActiveTab();
        }, 100);
    }
});

// Make calculator globally available for debugging
window.addEventListener('load', () => {
    if (window.calculator) {
        console.log('Advanced Investment Calculator loaded successfully!');
    }
});