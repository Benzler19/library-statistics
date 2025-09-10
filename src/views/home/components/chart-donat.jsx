import React, { useState, useEffect } from 'react';
import { Chart } from 'primereact';

const ChartUser = () => {
    const [chartData, setChartData] = useState({});
    const [chartOptions, setChartOptions] = useState({});

    useEffect(() => {
        const documentStyle = getComputedStyle(document.documentElement);
        const data = {
            labels: ['ทั่วไป', 'นักเรียน', 'บุคลากร'],
            datasets: [
                {
                    data: [300, 50, 100],
                    backgroundColor: [
                        '#5ac2f7', 
                        '#5c9ff6', 
                        '#ff7d94'  
                    ],
                    hoverBackgroundColor: [
                        '#5ac2f7', 
                        '#5c9ff6', 
                        '#ff7d94'
                    ]
                }
            ]
        };
        const options = {
            cutout: '60%'
        };

        setChartData(data);
        setChartOptions(options);
    }, []);


    return (
        <div>
            <Chart type="doughnut" data={chartData} options={chartOptions} className="w-full md:w-30rem h-[30rem]" />
        </div>
    );
}

export default ChartUser;
