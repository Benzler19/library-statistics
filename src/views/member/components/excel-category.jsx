import React, { useState } from "react";
import { Button } from "primereact/button";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import { UserModel } from "../../../models";
import { Loading, Enum } from "../../../components/customComponent"

const user_model = new UserModel();

const ExcelCategory = () => {
  const [state, setState] = useState({});

  const getPrefixName = (id) => {
    const prefixItem = Enum.prefix.find((item) => item.id === id);
    return prefixItem ? prefixItem.name : "";
  };
  
  const getIsActiveName = (id) => {
    const activeItem = Enum.is_active.find((item) => item.id === id);
    return activeItem ? activeItem.name : "-";
  };

  const getIsActive = (isActive) => {
    return isActive ? "เป็นสมาชิก" : "ไม่เป็นสมาชิก";
  };
  
  const exportExcel = async () => {
    const stu_member = await user_model.getStuuserBy();
    setState({ ...state, stu_member: stu_member.data });
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Sheet1");
    

    // Row 1
    worksheet.mergeCells("A1:I1");
    worksheet.getCell("A1").value = `รายชื่อนักเรียนโรงเรียนหนองยางพิทยาคม`;
    worksheet.getCell("A1").alignment = { horizontal: "center", vertical: "middle" };
    worksheet.getCell("A1").font = { bold: true };
    worksheet.getRow(1).height = 30;

    // Row 2
    worksheet.mergeCells("A2:I2");

    // Row 3 - Header
    const headerRow = worksheet.addRow([
      "รหัสนักเรียน",
      "คำนำหน้าชื่อ",
      "ชื่อ",
      "นามสกุล",
      "ชั้นเรียน",
      "ห้องเรียน",
      "สถานะสมาชิก",
      "วันเริ่มต้นสมาชิก",
      "วันสิ้นสุดสมาชิก",
    ]);
    worksheet.getRow(headerRow.number).height = 30;

    // Table Data
    stu_member.data?.forEach((entry, index) => {
      const formatDate = (dateString) => {
        const date = new Date(dateString);
        const day = date.getDate().toString().padStart(2, '0'); // เติม 0 หน้าเลขวันที่
        const month = (date.getMonth() + 1).toString().padStart(2, '0'); // เติม 0 หน้าเลขเดือน
        const year = date.getFullYear() + 543; // Convert to Buddhist Era
    
        return `${day}/${month}/${year}`;
      };
    
      worksheet.addRow([
        entry.member_id,
        getPrefixName(entry.prefix_id),
        entry.firstname,
        entry.lastname,
        entry.classroom,
        entry.room,
        getIsActive(entry.is_active),
        formatDate(entry.create_date), // ใช้ฟังก์ชันในการแปลงวันที่
        formatDate(entry.end_date),    // ใช้ฟังก์ชันในการแปลงวันที่
      ]);
    });
    

    // Formatting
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
        if (rowNumber === 3) {
          cell.font = { bold: true };
        }
        cell.alignment = { horizontal: "center", vertical: "middle", wrapText: true };
      });
    });

    worksheet.columns = [
      { width: 9 },  // A
      { width: 9 },  // B
      { width: 18 }, // C
      { width: 18 }, // D
      { width: 14 }, // E
      { width: 7 },  // F
      { width: 10 }, // G
      { width: 12 }, // H
      { width: 12 }, // I
    ];
    
    worksheet.pageSetup.fitToPage = true;

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    saveAs(blob, `สรุปจำนวนหนังสือนำเข้าแยกตามหมวดหมู่.xlsx`);
  };

  return (
    <Button
      className="h-6 text-xs w-[8rem] mb-2 sm:mb-0 sm:mr-2 bg-green-800"
      label="ดาวโหลด Ex"
      icon="pi pi-file-excel"
      onClick={exportExcel}
    />
  );
};

export default ExcelCategory;
