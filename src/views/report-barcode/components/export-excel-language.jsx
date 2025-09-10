import React, { useState, useEffect } from "react";
import { Button } from "primereact/button";
import { Calendar } from "primereact/calendar";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import { BookModel } from "../../../models";
import { CalendarThai } from "../../../components/customComponent";
import * as translater from "./../translator"
const book_model = new BookModel();

const ExcelExportLanguage = (props) => {
  const languages = localStorage.getItem("language") || "th"
  const translate = translater.book_case.export[languages]
  const { sub_category, category, language, type } = props
  CalendarThai();
  const formattedDate = (date) => {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  };
  const [state, setState] = useState({
    start_date: formattedDate(new Date()),
    end_date: formattedDate(new Date())
  })
  const exportExcel = async () => {
    const book_language = await book_model.getBookLanguageImportBy({ start_date: state.start_date, end_date: state.end_date });

    // Sort the data by book_language
    const sortedData = book_language.data?.sort((a, b) => a.book_language.localeCompare(b.book_language));

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Sheet1");

    //row1
    worksheet.mergeCells("A1:G1");
    worksheet.getCell("A1").value = `รายงานทะเบียนหนังสือแยกตามหมวดหนังสือและภาษา`;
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
    const headerRow = worksheet.addRow(["ลำดับ", "วันที่นำเข้า", "หมวดหมู่", "เลขทะเบียน", "ชื่อหนังสือ", "ภาษา"]);
    worksheet.getRow(headerRow.number).height = 30;

    //table
    sortedData.forEach((item, index) => {
      let categoryName = "";
      let subCategoryName = "";
      let languageName = "";
      let typeName = "";

      category.forEach((e) => {
        if (item.category == e.id) {
          categoryName = e.name;
        }
      });
      sub_category.forEach((e) => {
        if (item.sub_category == e.id) {
          subCategoryName = e.name;
        }
      });
      language.forEach((e) => {
        if (item.book_language == e.id) {
          languageName = e.name;
        }
      });
      type.forEach((e) => {
        if (item.book_type == e.id) {
          typeName = e.name;
        }
      });
      worksheet.addRow([
        index + 1,
        dateFormatShort(item.book_date),
        typeName,
        item.registration_number,
        item.book_name,
        languageName,
        // categoryName,
        // subCategoryName,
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
        if (rowNumber === 4) {
          cell.font = { bold: true };
        }
        if (colNumber >= 3 && colNumber <= 7 && rowNumber >= 5) {
          cell.alignment = { horizontal: "left", vertical: "middle", wrapText: true };
        } else {
          cell.alignment = { horizontal: "center", vertical: "middle", wrapText: true };
        }
      });
    });

    worksheet.columns = [
      { width: 8 }, // A
      { width: 12 }, // B
      { width: 20 }, // C
      { width: 25 }, // D
      { width: 30 }, // E
      { width: 20 }, // F
      { width: 20 }, // G
      { width: 20 }, // H
    ];

    worksheet.pageSetup.fitToPage = true; //ปรับให้พอดีหน้า

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    saveAs(blob, `รายงานทะเบียนหนังสือแยกตามหมวดหมู่และภาษา.xlsx`);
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
    <div>
      <div className="flex gap-1 items-center justify-center">
        <Calendar
          locale="th"
          value={new Date(state.start_date)}
          onChange={(e) => setState({ ...state, start_date: formattedDate(e.target.value) })}
          maxDate={new Date(state.end_date)}
          pt={{
            input: {
              root: ({ }) => ({
                className: "rounded-full h-10 w-full",
              }),
            },
          }}
        />
        <label className="text-lg pr-1 pl-1">{translate.to}</label>
        <Calendar
          locale="th"
          value={new Date(state.end_date)}
          onChange={(e) => setState({ ...state, end_date: formattedDate(e.target.value) })}
          minDate={new Date(state.start_date)}
          pt={{
            input: {
              root: ({ }) => ({
                className: "rounded-full h-10 w-full",
              }),
            },
          }}
        />
      </div>
      <div className="mt-2 flex justify-center items-center">
        <Button
          label={translate.download}
          outlined
          onClick={() => exportExcel()}
          rounded
          className="hover:bg-[#AAEAAA] hover:text-white"
          pt={{ root: { className: "h-8 w-40" } }}
        />
      </div>
    </div>
  );
};

export default ExcelExportLanguage;
