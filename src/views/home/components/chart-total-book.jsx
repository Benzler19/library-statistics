import React, { useState, useEffect } from "react"
import { Chart } from "primereact"
import { BorrowBookModel,BookModel } from "../../../models"
import { Enum } from "../../../components/customComponent"
const borrow_book_model = new BorrowBookModel()
const book_model = new BookModel()

const ChartTotalBook = () => {
  const language = localStorage.getItem("language") || "th"
  const [chartData, setChartData] = useState({})
  const [chartOptions, setChartOptions] = useState({})
  const [state, setState] = useState({})
  const fetchData = async () => {
    const book = await book_model.getBookBy()
    const countCategory = Array.from({ length: 12 }, () => {
      const categoryCounts = {}
      Enum.category.forEach((cat) => {
        categoryCounts[cat.name] = 0
      })
      return categoryCounts
    })

    book.data.forEach((item) => {
      const category = Enum.category.find((cat) => cat.id === item.category)
      if (category) {
        const month = new Date(item.book_date).getMonth()
        const categoryName = category.name

        if (month >= 0 && month < 12) {
          countCategory[month][categoryName] += 1
        }
      }
    })

    const datasetData = Array.from({ length: 12 }, () => {
      const monthData = []
      Enum.category.forEach((cat) => {
        monthData.push(0)
      })
      return monthData
    })

    const backgroundColor = ["#A2DED0", "#FAD0C9", "#C8B6E8", "#F8D5A3", "#B6E3F5", "#E1B8F4", "#F7DEB1", "#B7EFC5", "#F1C6E7", "#D6F3EB"]

    countCategory.forEach((monthCategoryCounts, monthIndex) => {
      Enum.category.forEach((cat, catIndex) => {
        datasetData[monthIndex][catIndex] = monthCategoryCounts[cat.name] || 0
      })
    })

    const datasets = Enum.category.map((cat, catIndex) => ({
      label: cat.name,
      backgroundColor: backgroundColor[catIndex],
      data: datasetData.map((data) => data[catIndex]),
    }))

    const documentStyle = getComputedStyle(document.documentElement)
    const textColor = documentStyle.getPropertyValue("--text-color")
    const textColorSecondary = documentStyle.getPropertyValue("--text-color-secondary")
    const surfaceBorder = documentStyle.getPropertyValue("--surface-border")
    let labels
    if (language === "th") {
      labels = ["มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน", "กรกฏาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"]
    } else {
      labels = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
    }

    const data = {
      labels: labels,
      datasets: datasets,
    }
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
          stacked: true,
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
          stacked: true,
          title: {
            display: true,
            text: "เล่ม",
          },
          ticks: {
            color: textColorSecondary,
          },
          grid: {
            color: surfaceBorder,
            drawBorder: false,
          },
        },
      },
    }

    setChartData(data)
    setChartOptions(options)
    setState({ ...state, book: book.data, datasets: datasets })
  }

  useEffect(() => {
    fetchData()
  }, [])

  return (
    <div>
      <Chart type="bar" data={chartData} options={chartOptions} className="flex w-full" />
    </div>
  )
}

export default ChartTotalBook
