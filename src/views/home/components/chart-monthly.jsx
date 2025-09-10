import React, { useState, useEffect } from "react";
import Chart from "react-apexcharts";
import { BookModel } from "../../../models";
import { Enum } from "../../../components/customComponent";

const book_model = new BookModel();
const language = localStorage.getItem("language") || "th";

const ChartMonthly = (props) => {
  const { member, guest } = props;

  let labels;
  if (language === "th") {
    labels = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
  } else {
    labels = ["JAN", "FEB", "MAR", "APR", "May", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  }

  const generateEmptyData = () => Array(12).fill(0);

  const countEntriesByMonth = (data) => {
    const counts = generateEmptyData();
    data?.forEach((entry) => {
      const monthIndex = new Date(entry.first_in_time).getMonth(); 
      counts[monthIndex]++;
    });
    return counts;
  };

  const generateSeriesData = () => {
    const memberCounts = countEntriesByMonth(member); 
    const guestCounts = countEntriesByMonth(guest); 
    return [
      { name: language == "th" ? "สมาชิก" : "Member", data: memberCounts },
      { name: language == "th" ? "นักเรียนทั่วไป" : "General students", data: guestCounts },
    ];
  };


  const chartData = {
    series: generateSeriesData(),
    options: {
      chart: {
        redrawOnParentResize: true,
        type: "bar",
        height: 100,
        width: "100%",
        stacked: true,
        toolbar: {
          show: false,
        },
      },
      title: {
        text: language == "th" ? "การเข้าใช้งานประจำเดือน" : "Monthly active users",
        style: {
          fontSize: "20px",
          fontWeight: "bold",
          fontFamily: "Noto Sans Thai",
          color: "#263238",
        },
      },
      responsive: [
        {
          breakpoint: 480,
          options: {
            legend: {
              position: "bottom",
              offsetY: 0,
            },
            plotOptions: {
              bar: {
                horizontal: false,
                borderRadius: 6,
                borderRadiusApplication: "end", // 'around', 'end'
                borderRadiusWhenStacked: "last", // 'all', 'last'
                dataLabels: {
                  total: {
                    enabled: false,
                    style: {
                      fontSize: "10px",
                      fontFamily: "Noto Sans Thai",
                    },
                  },
                },
              },
            },
          },
          
        },
      ],
      legend: {
        position: "top",
        offsetY: -10,
        fontFamily: "Noto Sans Thai",
        // itemMargin: {
        //   horizontal: 7,
        //   vertical: 0,
        // },
      },
      plotOptions: {
        bar: {
          horizontal: false,
          borderRadius: 10,
          borderRadiusApplication: "end", // 'around', 'end'
          borderRadiusWhenStacked: "last", // 'all', 'last'
          dataLabels: {
            total: {
              enabled: true,
              style: {
                fontSize: "10px",
                fontFamily: "Noto Sans Thai",
              },
            },
          },
        },
      },
      xaxis: {
        type: "category",
        categories: labels,
        labels: {
          style: {
            colors: "#000000",
            fontFamily: "Noto Sans Thai",
          },
        },
        axisTicks: {
          show: false,
        },
      },
      yaxis: {
        tickAmount: 10,
        min: 0,
        labels: {
          style: {
            colors: "#000000",
            fontSize: "10px",
            fontFamily: "Noto Sans Thai",
          },
          formatter: function (value) {
            return value.toFixed(0);
          },
        },
        axisBorder: {
          show: true,
          offsetX: 0,
          offsetY: 0,
        },

        title: {
          text: language == "th" ? "จำนวนผู้ใช้" : "Number of users",
          rotate: -90,
          offsetX: 7,
          offsetY: 0,
          style: {
            colors: "#000000",
            fontSize: "12px",
            fontFamily: "Noto Sans Thai",
          },
        },
      },

      colors: ["#B19CD7", "#FCCF55"],
    },
  };

  return (
    <div className="max-lg:h-80 lg:h-full w-full">
      <Chart
        options={chartData.options}
        series={chartData.series}
        type="bar"
        width="100%" // Set width to 100% of container
        height="100%" // Set height to 100% of container
      />
    </div>
  );
};

export default ChartMonthly;
