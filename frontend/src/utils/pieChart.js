import Chart from 'chart.js/auto';

const defaultColors = [
    'rgb(255, 99, 132)',
    'rgb(255, 159, 64)',
    'rgb(255, 205, 86)',
    'rgb(75, 192, 192)',
    'rgb(54, 162, 235)',
];

const defaultLabels = ['Red', 'Orange', 'Yellow', 'Green', 'Blue'];

export function initPieChart(canvasElement, { data: customData = null, title = '' } = {}) {
    if (!canvasElement) return null;

    const existingChart = Chart.getChart(canvasElement);
    if (existingChart) {
        existingChart.destroy();
    }

    const data = customData || {
        labels: defaultLabels,
        datasets: [
            {
                label: 'Сумма',
                data: [12, 19, 3, 5, 2],
                backgroundColor: defaultColors,
                hoverOffset: 4,
            },
        ],
    };

    return new Chart(canvasElement, {
        type: 'pie',
        data: data,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                },
                title: {
                    display: Boolean(title),
                    text: title,
                    font: {
                        size: 20,
                        weight: 'bold',
                    },
                    color: '#212529',
                    padding: {
                        bottom: 12,
                    },
                },
            },
        },
    });
}

export function createPieData(values) {
    return {
        labels: defaultLabels,
        datasets: [
            {
                label: 'Сумма',
                data: values,
                backgroundColor: defaultColors,
                hoverOffset: 4,
            },
        ],
    };
}
