import { createPieData, initPieChart } from '../utils/pieChart.js';

export class Dashboard {
    constructor() {
        this.incomeChart = null;
        this.expenseChart = null;
        this.initPeriodButtons();
        this.initDatePickers();
        this.initCharts();
    }

    initDatePickers() {
        document.querySelectorAll('.dashboard-period-bar [data-date-trigger]').forEach(button => {
            const input = document.getElementById(button.dataset.dateTrigger);
            button.addEventListener('click', () => {
                if (typeof input.showPicker === 'function') input.showPicker();
                else input.click();
            });
            input.addEventListener('change', () => {
                button.textContent = input.value ? new Date(`${input.value}T00:00:00`).toLocaleDateString('ru-RU') : 'Дата';
            });
        });
    }

    initPeriodButtons() {
        const buttons = [...document.querySelectorAll('.dashboard-period-bar [data-period]')];
        buttons.forEach(button => button.addEventListener('click', () => {
            buttons.forEach(item => {
                const selected = item === button;
                item.classList.toggle('active', selected);
                item.classList.toggle('btn-secondary', selected);
                item.classList.toggle('btn-outline-secondary', !selected);
                item.setAttribute('aria-pressed', String(selected));
            });
        }));
    }

    initCharts() {
        this.incomeChart = initPieChart(document.getElementById('incomePieChart'), {
            title: 'Доходы',
            data: createPieData([12, 32, 8, 10, 6]),
        });

        this.expenseChart = initPieChart(document.getElementById('expensePieChart'), {
            title: 'Расходы',
            data: createPieData([5, 14, 28, 24, 16]),
        });
    }
}
