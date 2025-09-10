import React, { useState, useEffect } from "react"
import { Button } from "primereact";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import { BookModel } from "../../../models";

const book_model = new BookModel()

const ExcelCategory = (props) => {
  const {category} = PaymentResponse
  const [state, setState] = useState({})

  const exportExcel = async () => {
    const book_category = await book_model.getBookCategoryBy()
    setState({ ...state, book_category: book_category.data })
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Sheet1");
    //row1
    worksheet.mergeCells("A1:C1");
    worksheet.getCell("A1").value = `สรุปจำนวนหนังสือนำเข้าแยกตามหมวดหมู่`;
    worksheet.getCell("A1").alignment = { horizontal: "center", vertical: "middle" };
    worksheet.getCell("A1").font = { bold: true };
    worksheet.getRow(1).height = 30;
    //row2
    worksheet.mergeCells("A2:C2");
    //row3 header
    const headerRow = worksheet.addRow([
      "ลำดับ",
      "หมวดหมู่",
      "จำนวน",
    ]);
    worksheet.getRow(headerRow.number).height = 30;
    //table
    category?.forEach((category, index) => {
      const count_book = book_category.data?.find((entry) => parseInt(entry.category, 10) === index+1);

      worksheet.addRow([
        index + 1,
        category ? category.name : "-",
        count_book ? count_book.count_category : 0,
      ]);
    });

    worksheet.eachRow({ includeEmpty: true }, (row, rowNumber) => {
      row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
        if (rowNumber > 2) {
          cell.border = {
            top: { style: "thin" },
            left: { style: "thin" },
            bottom: { style: "thin" },
            right: { style: "thin" },
          };
        }
        if (rowNumber === 3) {
          cell.font = { bold: true };
        }
        if (colNumber === 2 && rowNumber >= 4 && rowNumber <= 13) { //B4-B13 
          cell.alignment = { horizontal: "left", vertical: "middle", wrapText: true };
        } else {
          cell.alignment = { horizontal: "center", vertical: "middle", wrapText: true };
        }
      });
    });

    worksheet.columns = [
      { width: 10 }, // A
      { width: 50 }, // B
      { width: 20 }, // C
    ];
  
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    saveAs(blob, `สรุปจำนวนหนังสือนำเข้าแยกตามหมวดหมู่.xlsx`);
  };

  return (
    <Button
      label="ดาวน์โหลดรายงาน"
      outlined
    //   pt={{ label: { className: "font-light" } }}
    //   className="h-7 w-24 border-[#24d7fe] text-white text-sm shadow shadow-[#24d7fe]"
      onClick={() => exportExcel()}
      
    />
  );
};

export default ExcelCategory;
