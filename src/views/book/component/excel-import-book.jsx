import React, { useState, useEffect } from "react";
import { Button } from "primereact";
import { Calendar } from "primereact/calendar";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import { BookModel } from "../../../models";
import { CalendarThai } from "../../../components/customComponent";
const book_model = new BookModel();

const ExcelImportBook = (props) => {
  CalendarThai();
  const { category } = props;
  const formattedDate = (date) => {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  };
  const [state, setState] = useState({ start_date: formattedDate(new Date()), end_date: formattedDate(new Date()) });

  const exportExcel = async () => {
    const book_import = await book_model.getBookImportBy({ start_date: state.start_date, end_date: state.end_date });
    const workbook = new ExcelJS.Workbook();

    const worksheet = workbook.addWorksheet("Sheet1");
    //row1
    worksheet.mergeCells("A1:G1");
    worksheet.getCell("A1").value = `สรุปจำนวนหนังสือนำเข้า`;
    worksheet.getCell("A1").alignment = { horizontal: "center", vertical: "middle" };
    worksheet.getCell("A1").font = { bold: true };
    worksheet.getRow(1).height = 30;
    //row2
    worksheet.mergeCells("A2:G2");
    worksheet.getCell("A2").value = `ตั้งแต่วันที่ ${dateFormatLong(state.start_date)} ถึง ${dateFormatLong(state.end_date)}`;
    worksheet.getCell("A2").alignment = { horizontal: "center", vertical: "middle" };
    worksheet.getRow(2).height = 25;

    worksheet.getRow(3).height = 10;
    //row4 header
    const headerRow = worksheet.addRow(["ลำดับ", "วันที่นำเข้า", "ชื่อหนังสือ", "หมวดหมู่", "หมวดหมู่ย่อย", "ผู้แต่ง", "นามปากกา"]);
    worksheet.getRow(headerRow.number).height = 30;
    //table
    book_import.data?.forEach((item, index) => {
        // const find_category = category.find((entry) => parseInt(entry.category, 10) === item.category);
        worksheet.addRow([
            index + 1,
            dateFormatShort(item.book_date),
            item.book_name,
            item.category,
            item.sub_category,
            item.book_author,
            item.pseudonym,
          ]);
    })

    worksheet.eachRow({ includeEmpty: true }, (row, rowNumber) => {
        row.eachCell({ includeEmpty: true }, (cell) => {
          if (rowNumber > 2) {
            cell.border = {
              top: { style: "thin" },
              left: { style: "thin" },
              bottom: { style: "thin" },
              right: { style: "thin" },
            };
          }
          if (rowNumber === 4) {
            cell.font = { bold: true };
          }
          cell.alignment = { horizontal: "center", vertical: "middle", wrapText: true };
        });
      });


    worksheet.columns = [
      { width: 8 }, // A
      { width: 12 }, // B
      { width: 40 }, // C
      { width: 30 }, // D
      { width: 30 }, // E
      { width: 15 }, // F
      { width: 15 }, // G
    ];

    worksheet.pageSetup.fitToPage = true; //ปรับให้พอดีหน้า

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    saveAs(blob, `สรุปจำนวนหนังสือนำเข้าแยกตามหมวดหมู่.xlsx`);
  };

  const dateFormatLong = (date) => {
    return new Date(date).toLocaleDateString("th-TH", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };
  const dateFormatShort = (date) => {
    return new Date(date).toLocaleDateString("th-TH", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
  };

  return (
    <div className="flex flex-col gap-1">
      <Calendar
        locale="th"
        value={new Date(state.start_date)}
        onChange={(e) => setState({ ...state, start_date: formattedDate(e.target.value) })}
        maxDate={new Date(state.end_date)}
      />
      <label>ถึง</label>
      <Calendar
        locale="th"
        value={new Date(state.end_date)}
        onChange={(e) => setState({ ...state, end_date: formattedDate(e.target.value) })}
        minDate={new Date(state.start_date)}
      />
      <Button
        label="ดาวน์โหลดรายงาน"
        outlined
        //   pt={{ label: { className: "font-light" } }}
        //   className="h-7 w-24 border-[#24d7fe] text-white text-sm shadow shadow-[#24d7fe]"
        onClick={() => exportExcel()}
      />
    </div>
  );
};

export default ExcelImportBook;
