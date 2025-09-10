import React, { useState, useEffect } from "react";
import { Button } from "primereact/button";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import { SubcaseModel } from "../../../models";
import { translateBook } from "./translater";
const language = localStorage.getItem("language") || "th";
const translate = translateBook.view[language];
const subcase_model = new SubcaseModel();

const ExcelExport = () => {
  const [data, setData] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await subcase_model.getSubcaseByGroup();
        setData(response.data);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchData();
  }, []);

  const exportToExcel = async () => {
    if (!Array.isArray(data)) {
      console.error("Data is not an array");
      return;
    }

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Subcases");

    // Add title
    worksheet.mergeCells("A1:E1");
    const titleCell = worksheet.getCell("A1");
    titleCell.value = "ข้อมูลตู้หนังสือ";
    titleCell.alignment = { horizontal: "center", vertical: "middle" };
    titleCell.font = {
      name: "Arial",
      family: 4,
      size: 16,
      bold: true,
      color: { argb: "FF000000" },
    };
    titleCell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FFFFFFFF" },
    };
    worksheet.getRow(1).height = 30;

    // Add header row
    const headerRow = worksheet.addRow([
      "ชื่อตู้หนังสือ",
      "ชั้นหนังสือ",
      "ชื่อหนังสือ",
      "รหัสหนังสือ",
      "หัวเรื่อง",
    ]);
    headerRow.font = {
      name: "Arial",
      family: 4,
      size: 14,
      bold: true,
      color: { argb: "FF000000" },
    };
    headerRow.alignment = { horizontal: "center", vertical: "middle" };
    headerRow.height = 30;
    headerRow.eachCell({ includeEmpty: true }, (cell) => {
      cell.border = {
        top: { style: "thin", color: { argb: "FF000000" } },
        left: { style: "thin", color: { argb: "FF000000" } },
        bottom: { style: "thin", color: { argb: "FF000000" } },
        right: { style: "thin", color: { argb: "FF000000" } },
      };
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFFFFFFF" },
      };
    });

    worksheet.columns = [
      { width: 30 }, // A
      { width: 20 }, // B
      { width: 20 }, // C
      { width: 15 }, // D
      { width: 50 }, // E
    ];

    let previousCaseName = "";
    let mergeStartRow = 2;
    let mergeEndRow = 2;

    data.forEach((item, index) => {
      const row = worksheet.addRow([
        item.case_name || "",
        item.subcase_name || "",
        item.book_name || "",
        item.book_id || "",
        item.book_title || "",
      ]);

      row.font = {
        name: "Arial",
        family: 4,
        size: 12,
        color: { argb: "FF000000" },
      };

      // Set alignment for each cell in the row
      row.getCell(1).alignment = { horizontal: "center", vertical: "middle" }; // A
      row.getCell(2).alignment = { horizontal: "center", vertical: "middle" }; // B
      row.getCell(3).alignment = { horizontal: "center", vertical: "middle" }; // C
      row.getCell(4).alignment = { horizontal: "center", vertical: "middle" }; // D
      row.getCell(5).alignment = { horizontal: "left", vertical: "middle" }; // E - Align left

      if (item.case_name === previousCaseName) {
        mergeEndRow = row.number;
      } else {
        if (mergeStartRow < mergeEndRow) {
          worksheet.mergeCells(`A${mergeStartRow}:A${mergeEndRow}`);
        }
        mergeStartRow = row.number;
        mergeEndRow = row.number;
      }

      previousCaseName = item.case_name;
      row.eachCell({ includeEmpty: true }, (cell) => {
        cell.border = {
          top: { style: "thin", color: { argb: "FF000000" } },
          left: { style: "thin", color: { argb: "FF000000" } },
          bottom: { style: "thin", color: { argb: "FF000000" } },
          right: { style: "thin", color: { argb: "FF000000" } },
        };
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FFFFFFFF" },
        };
      });
    });

    if (mergeStartRow < mergeEndRow) {
      worksheet.mergeCells(`A${mergeStartRow}:A${mergeEndRow}`);
    }

    worksheet.pageSetup.fitToPage = true; //ปรับให้พอดีหน้า

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    saveAs(blob, `รายงานทะเบียนแยกตามสถานที่เก็บและชั้นวาง.xlsx`);
  };

  return (
    <div>
      <Button
        onClick={exportToExcel}
        label={translate.DownloadExcel}
        icon="pi pi-file-excel"
        className="h-6 font-light text-xs"
      />
    </div>
  );
};

export default ExcelExport;
