import { BorrowModel } from "../../../models"
import ExcelJS from "exceljs"
import { saveAs } from "file-saver"
const borrow_model = new BorrowModel()

const formatDate = (data) => {
  let date = new Date(data).toLocaleDateString("th-TH")
  return date
}
const formatIsActive = (data) => {
    return data == 2 ?'คืน':'ยังไม่คืน' 
} 
export const generateExcel = async (data) => {
  const borrow = await borrow_model.getBorrowByMemberId({ member_id: data })
  const workbook = new ExcelJS.Workbook()
  const worksheet = workbook.addWorksheet("Sheet1")
  //row1
  worksheet.mergeCells("A1:E1")
  worksheet.getCell("A1").value = `สรุปการยืม-คืนหนังสือของสมาชิค`
  worksheet.getCell("A1").alignment = { horizontal: "center", vertical: "middle" }
  worksheet.getCell("A1").font = { bold: true }
  worksheet.getRow(1).height = 30
  //row2
  worksheet.mergeCells("A2:C2")
  //row3 header
  const headerRow = worksheet.addRow(["ลำดับ", "ชื่อหนังสือ", "สถานะการยืม", "วันที่ยืม", "วันที่คืน"])
  worksheet.getRow(headerRow.number).height = 30
  //table
  borrow.data?.forEach((borrow, index) => {
    worksheet.addRow([
      index + 1,
      borrow.book_name ?? "-",
      formatIsActive(borrow.status_borrow) ?? "-",
      formatDate(borrow.borrow_date) ?? "-",
      formatDate(borrow.revert_date) ?? "-",
    ])
  })

  worksheet.eachRow({ includeEmpty: true }, (row, rowNumber) => {
    row.eachCell({ includeEmpty: true }, (cell) => {
      if (rowNumber > 2) {
        cell.border = {
          top: { style: "thin" },
          left: { style: "thin" },
          bottom: { style: "thin" },
          right: { style: "thin" },
        }
      }
      if (rowNumber === 3) {
        cell.font = { bold: true }
      }
      cell.alignment = { horizontal: "center", vertical: "middle", wrapText: true }
    })
  })

  worksheet.columns = [
    { width: 15 }, // A
    { width: 40 }, // B
    { width: 25 }, // C
    { width: 25 }, // C
    { width: 25 }, // C
  ]

  const buffer = await workbook.xlsx.writeBuffer()
  const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })
  saveAs(blob, `สรุปการยืม-คืนหนังสือของสมาชิค.xlsx`)
}
