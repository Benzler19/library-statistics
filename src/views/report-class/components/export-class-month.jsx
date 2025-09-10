import React, { useState, useEffect } from "react";
import { Button } from "primereact/button";
import { Calendar } from "primereact/calendar";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import { DoorModel } from "../../../models";
import { CalendarThai } from "../../../components/customComponent";
import { Enum } from "../../../components/customComponent"
import * as translater from "../translator"

const door_model = new DoorModel();

const ExcelExportType = (props) => {
  const languages = localStorage.getItem("language") || "th"
  const translate = translater.book_case.export[languages]

  CalendarThai();
  const formattedDate = (date) => {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  };

  const getFirstAndLastOfMonth = () => {
    const now = new Date();
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    return {
      start_date: formattedDate(firstDay),
      end_date: formattedDate(lastDay),
    };
  };

  const [state, setState] = useState(getFirstAndLastOfMonth());

  const groupByClassroom = (students) => {
    return students.reduce((acc, student) => {
      const classroom = student.classroom || "ไม่ทราบชั้นเรียน";
      if (!acc[classroom]) {
        acc[classroom] = [];
      }
      acc[classroom].push(student);
      return acc;
    }, {});
  };


  const exportExcel = async () => {
    const student = await door_model.getPersPersonByDateRange({ start_date: state.start_date, end_date: state.end_date });
    const classroom = groupByClassroom(student.data);
    const workbook = new ExcelJS.Workbook();

    const createSheet = (worksheet, data, title) => {
      //row1
      worksheet.mergeCells("A1:H1");
      worksheet.getCell("A1").value = title;
      worksheet.getCell("A1").alignment = { horizontal: "center", vertical: "middle" };
      worksheet.getCell("A1").font = { bold: true };
      worksheet.getRow(1).height = 30;

      //row2
      worksheet.mergeCells("A2:H2");
      worksheet.getCell("A2").value = `เดือน ${dateFormatLong(state.start_date)}`;
      worksheet.getCell("A2").alignment = { horizontal: "center", vertical: "middle" };
      worksheet.getRow(2).height = 25;

      worksheet.getRow(3).height = 10;

      //row4 header
      if (data.length > 0) {
      const headerRow = worksheet.addRow(["ลำดับ", "รหัสนักเรียน", "ชื่อ", "นามสกุล", "วันที่เข้า", "เวลาเข้า", "วันที่ออก", "เวลาออก"]);
      worksheet.getRow(headerRow.number).height = 30;

      //table
      data.forEach((item, index) => {
        worksheet.addRow([
          index + 1,
          item.pin,
          item.name,
          item.last_name,
          item.first_in_date_format,
          item.first_in_time_format,
          item.last_out_date_format,
          item.last_out_time_format,
        ]);
      });
    } else {
      const headerRow = worksheet.addRow(["ลำดับ", "รหัสนักเรียน", "ชื่อ", "นามสกุล", "วันที่เข้า", "เวลาเข้า", "วันที่ออก", "เวลาออก"]);
      worksheet.getRow(headerRow.number).height = 30;
    }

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
          if (colNumber >= 3 && colNumber <= 4 && rowNumber != 4) {
            cell.alignment = { horizontal: "left", vertical: "middle", wrapText: true };
          } else {
            cell.alignment = { horizontal: "center", vertical: "middle", wrapText: true };
          }
        });
      });

      worksheet.columns = [
        { width: 8 }, // A
        { width: 15 }, // B
        { width: 25 }, // C
        { width: 25 }, // D
        { width: 15 }, // E
        { width: 15 }, // F
        { width: 15 }, // G
        { width: 15 }, // H
      ];

      worksheet.pageSetup.fitToPage = true;
    };

    if (student.data.length === 0) {
      createSheet(workbook.addWorksheet("Sheet"), [], "สถิติการเข้าใช้ห้องสมุดของชั้น -");
    } else {
      Object.entries(classroom).forEach(([classroomName, studentData]) => {
        createSheet(workbook.addWorksheet(classroomName), studentData, `สถิติการเข้าใช้ห้องสมุดของชั้น ${classroomName}`);
      });
    }

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    saveAs(blob, `สถิติการเข้าใช้ห้องสมุดแยกระดับชั้น เดือน ${dateFormatLong(state.start_date)}.xlsx`);
  };

  const dateFormatLong = (date) => {
    return new Date(date).toLocaleDateString("th-TH", {
      year: "numeric",
      month: "long",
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
          onChange={(e) => {
            const selectedDate = e.target.value;
            const firstDay = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
            const lastDay = new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 0);
            setState({
              start_date: formattedDate(firstDay),
              end_date: formattedDate(lastDay),
            });
          }}
          maxDate={new Date()}
          view="month"
          dateFormat="MM"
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

export default ExcelExportType;
