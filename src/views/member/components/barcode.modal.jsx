import React, { useState, useEffect } from "react";
import { Calendar } from "primereact/calendar";
import { Dialog, Button, InputText } from "primereact";
import { AttachmentModel, UserModel } from "../../../models";
import jsPDF from "jspdf";
import "jspdf-autotable";
import JsBarcode from "jsbarcode";
import "./font-normal";
import DateFormat from "../../../utils/date-format";
import * as translater from "../translator";

const user_model = new UserModel();
const attachment_model = new AttachmentModel();

const BarcodeModal = (props) => {
  const [expirationDate, setExpirationDate] = useState(null);
  const language = localStorage.getItem("language") || "th";
  const translate = translater.member.barcodeModal[language];
  const [state, setState] = useState({
    end_date: "",
  });

  useEffect(() => {
    const fetchData = async () => {
      setState({
        ...state,
        end_date,
      });
    };
    fetchData();
  }, []);

  const handleClose = () => {
    props.onClose();
  };

  const handleDateChange = (e) => {
    const date = e.value;
    if (date) {
      const formattedDate = formatDate(date);
      setExpirationDate(date); // เก็บค่า Date object
      setState((prevState) => ({ ...prevState, end_date: formattedDate }));
      updateDatabase(formattedDate);
    } else {
      setExpirationDate(null);
      setState((prevState) => ({ ...prevState, end_date: null }));
    }
  };

  const formatDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const updateDatabase = async (formattedDate) => {
    try {
      for (const item of props.list) {
        const user = await user_model.updateEnddateById({
          user_id: item.user_id,
          end_date: formattedDate,
        });
        console.log(`Updated end date for user ${item.user_id}:`, user);
      }
      // อาจจะเพิ่มการแจ้งเตือนว่าอัพเดทสำเร็จ
    } catch (error) {
      console.error("Error updating end date:", error);
      // เพิ่มการจัดการข้อผิดพลาด เช่น แสดง Toast หรือ Alert
    }
  };

  const pdfPrint = async (arrayData) => {
    for (let i = 0; i < arrayData.length; i++) {
      const item = arrayData[i];
      const attachment = await attachment_model.getAttachmentByRefId({
        ref_id: item.user_id,
      });
      item.base64 = attachment.data[0]?.base64 ?? "/image/preview-pic.png";
    }

    const date = new Date();
    const currentDate = DateFormat.toFormat(date, "DD-MM-YYYY");

    // ใช้ค่า expirationDate ที่ได้จาก Calendar
    const formattedExpirationDate = expirationDate
      ? DateFormat.toFormat(new Date(expirationDate), "DD-MM-YYYY")
      : "Not set";

    const doc = new jsPDF();
    doc.setFont("THSARABUN_0", "normal");
    const pageHeight = doc.internal.pageSize.height;
    const startX = 5;
    const startY = 10;
    const cellWidth = 95;
    const cellHeight = 45;
    const marginX = 10;
    const marginY = 0;
    const fontSize = 10;
    let currentX = startX;
    let currentY = startY + cellHeight + fontSize;
    let totalHeight = 0;

    arrayData.forEach((item, index) => {
      if (currentY + cellHeight + marginY + fontSize > pageHeight) {
        doc.addPage();
        currentY = startY + 50;
        totalHeight = 0;
      }

      doc.rect(currentX, currentY - cellHeight, cellWidth, cellHeight);

      const imageWidth = 10;
      const imageHeight = 10;
      doc.addImage(
        "/image/my.png",
        "JPEG",
        currentX + 3,
        currentY - cellHeight + 3,
        imageWidth,
        imageHeight
      );
      doc.addImage(
        "/image/preview-pic.png",
        "JPEG",
        currentX + 3,
        currentY - cellHeight + 15,
        15,
        20
      );

      const textX = currentX + imageWidth + 10;
      doc.setFontSize(18);
      doc.text(`ห้องสมุด`, textX + 25, currentY - cellHeight + 8);
      doc.text(`โรงเรียนเมืองยางศึกษา`, textX + 14, currentY - cellHeight + 14);
      doc.setFontSize(15);
      doc.text(
        `รหัส          ${item.member_id}`,
        textX + 5,
        currentY - cellHeight + 20
      );
      doc.text(
        `ชื่อ            ${item.firstname}`,
        textX + 5,
        currentY - cellHeight + 25
      );
      doc.text(
        `นามสกุล     ${item.lastname}`,
        textX + 5,
        currentY - cellHeight + 30
      );
      doc.setFontSize(12);
      doc.text(
        `วันที่ออกบัตร ${currentDate}`,
        currentX + 25,
        currentY - cellHeight + 37
      );
      doc.text(
        `วันหมดอายุ  ${formattedExpirationDate}`,
        currentX + 25,
        currentY - cellHeight + 40
      );

      const barcodeX = currentX + 65;
      const barcodeY = currentY - cellHeight + imageHeight + 4;
      const barcodeWidth = 25;
      const barcodeHeight = 8;

      const canvas = document.createElement("canvas");
      JsBarcode(canvas, item.member_id.toString(), {
        format: "CODE128",
        displayValue: false,
      });
      const barcodeDataURL = canvas.toDataURL();

      doc.addImage(
        barcodeDataURL,
        "PNG",
        barcodeX,
        barcodeY + 20,
        barcodeWidth,
        barcodeHeight
      );

      totalHeight += cellHeight + marginY + fontSize;
      currentX += cellWidth + marginX;
      if ((index + 1) % 2 === 0) {
        currentX = startX;
        currentY += cellHeight + marginY + fontSize;
      }
    });

    doc.output("save", "barcodeCard.pdf");
    handleClose();
  };

  const handlePrintAndUpdateDate = () => {
    handleDateChange({
      value: expirationDate ? new Date(expirationDate) : null,
    });

    pdfPrint(props.list);
  };

  return (
    <div>
      <Dialog
        header={translate.header}
        visible={props.isShow}
        onHide={() => handleClose()}
        className="w-[60vh] "
        draggable={false}
        footer={() => (
          <>
            <Button
              severity="primary"
              className={"h-8"}
              label={translate.confirm}
              onClick={handlePrintAndUpdateDate}
            />
            <Button
              type=""
              severity="secondary"
              outlined
              className={" h-8"}
              label={translate.cancel}
              onClick={() => handleClose()}
            />
          </>
        )}
        pt={{
          header: { className: "text-center p-y" },
          content: { className: "" },
        }}
      >
        <div className="flex justify-between">
          <label>{translate.printData}</label>
        </div>
        <div className="grid grid-cols-3 justify-between">
          {props.list.map((item, idx) => (
            <label key={idx}>{item.member_id}</label>
          ))}
        </div>

        <div className="flex justify-end ">
          <Calendar
            value={expirationDate}
            onChange={handleDateChange}
            dateFormat="dd/mm/yy" // ปรับรูปแบบวันที่ตามที่ต้องการ
            placeholder="เลือกวันหมดอายุ"
            showIcon
            readOnlyInput
            pt={{
              root: { className: 'w-48' }
            }}
          />
        </div>
      </Dialog>
    </div>
  );
};

export default BarcodeModal;
