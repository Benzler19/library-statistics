import React, { useState, useEffect } from "react";
import { Chart } from "primereact";

const ChartUser = () => {
  const [chartData, setChartData] = useState({});
  const [chartOptions, setChartOptions] = useState({});
  const language = localStorage.getItem("language") || "th";
  useEffect(() => {
    const documentStyle = getComputedStyle(document.documentElement);
    const textColor = documentStyle.getPropertyValue("--text-color");
    const textColorSecondary = documentStyle.getPropertyValue("--text-color-secondary");
    const surfaceBorder = documentStyle.getPropertyValue("--surface-border");
    let labels;
    if (language === "th") {
      labels = ["มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน", "กรกฏาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"];
    } else {
      labels = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    }

    const data = {
      labels: labels,
      datasets: [
        {
          label: language === "th" ? "ทั่วไป" : "General",
          backgroundColor: "#5ac2f7",
          data: [3, 2, 1.3, 1.7, 2, 1.3, 4, 3, 9, 10, 4, 2],
        },
        {
          label: language === "th" ? "นักเรียน" : "Student",
          backgroundColor: "#5c9ff6",
          data: [5, 2.9, 1, 9, 3.4, 5.6, 8, 3.3, 2, 6, 1, 9],
        },
        {
          label: language === "th" ? "บุคลากร" : "Staff",
          backgroundColor: "#ff7d94",
          data: [1.1, 2, 5, 8.4, 4.5, 7, 3.4, 4, 3.7, 2.6, 4.4, 1.3],
        },
      ],
    };
    const options = {
      maintainAspectRatio: false,
      aspectRatio: 0.8,
      plugins: {
        legend: {
          labels: {
            fontColor: textColor,
          },
        },
      },
      scales: {
        x: {
          ticks: {
            color: textColorSecondary,
            font: {
              weight: 500,
            },
          },
          grid: {
            display: false,
            drawBorder: false,
          },
        },
        y: {
          ticks: {
            color: textColorSecondary,
          },
          grid: {
            color: surfaceBorder,
            drawBorder: false,
          },
        },
      },
    };

    setChartData(data);
    setChartOptions(options);
  }, []);

  return (
    <div>
      <Chart type="bar" data={chartData} options={chartOptions} />
    </div>
  );
};

export default ChartUser;
