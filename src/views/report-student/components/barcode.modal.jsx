import React, { useState } from "react";
import { Dialog, Button, Dropdown, InputNumber } from "primereact";
import jsPDF from "jspdf";
import JsBarcode from "jsbarcode";
import "./font-normal";
import * as translater from "../translator";

export const book_type = [
  { id: "1", name: "หนังสือ", en: "Book" },
  { id: "2", name: "วารสาร", en: "Periodical" },
  { id: "3", name: "โสตทัศนวัสดุ", en: "Audiovisual materials" },
];

const BarcodeModal = (props) => {
  const [state, setState] = useState({
    selectedOption: "",
    barcodeCount: 1,
  })
  const language = localStorage.getItem("language") || "th";
  const translate = translater.book_case.barcodeModal[language];

  const handleClose = () => {
    props.onClose();
  };

  const bookTypeMapping = {
    1: "หนังสือ",
    2: "วารสาร",
    3: "โสตทัศนวัสดุ",
  };

  const pdfPrint = async () => {
    if (!state.selectedOption) {
      alert("กรุณาเลือกประเภท");
      return;
    }

    const selectedItem = props.list.find(item => item.id === state.selectedOption);
    if (!selectedItem) {
      alert("เลือกประเภทไม่ถูกต้อง");
      return;
    }
    const date = new Date();
    const newDate = new Date(date);
    newDate.setFullYear(date.getFullYear() + 3);
    const doc = new jsPDF();
    doc.setFont("THSARABUN_0", "normal");
    const startX = 15;
    const startY = 5;
    const cellWidth = 38;
    const cellHeight = 25;
    const marginX = 10;
    const marginY = 0;
    const fontSize = 10;
    let currentX = startX;
    let currentY = startY + cellHeight + fontSize;
    let totalHeight = 0;

    for (let i = 0; i < state.barcodeCount; i++) {
      const imageWidth = 3;
      const bookTypeName = bookTypeMapping[state.selectedOption] || "";
      const textX = currentX + imageWidth;
      doc.text(`ประเภท ${bookTypeName}`, textX, currentY - cellHeight + 5);
      doc.rect(currentX, currentY - cellHeight, cellWidth, cellHeight);
      const imageHeight = 5;
      const barcodeX = currentX + 1;
      const barcodeY = currentY - cellHeight + imageHeight;
      const barcodeWidth = 35;
      const barcodeHeight = 18;
      const canvas = document.createElement("canvas");
      JsBarcode(canvas, state.selectedOption.toString(), {
        format: "CODE128",
        displayValue: false,
      });
      const barcodeDataURL = canvas.toDataURL();

      doc.addImage(barcodeDataURL, "PNG", barcodeX, barcodeY + 1, barcodeWidth, barcodeHeight);
      totalHeight += cellHeight + marginY + fontSize;
      currentX += cellWidth + marginX;
      if ((i + 1) % 4 === 0) {
        currentX = startX;
        currentY += cellHeight + marginY + fontSize;
      }
    }
    doc.output("save", "บาร์โค้ดหมวดหมู่.pdf");
    // doc.output("dataurlnewwindow");
    handleClose();
  };

  const handleDropdownChange = (e) => {
    setState({
      ...state,
      selectedOption: e.value
    })
  };

  const dropdownOptions = book_type.map((item) => ({
    label: language === "th" ? item.name : item.en, 
    value: item.id,
  }));

  const handleNumberChange = (e) => {
    setState({
      ...state,
      barcodeCount: e.value
    })
  };

  return (
    <div>
      <Dialog
        header={translate.printBarcodeCate}
        visible={props.isShow}
        onHide={handleClose}
        className="w-[60vh]"
        draggable={false}
        footer={() => (
          <>
            <Button
              severity="primary"
              className={"h-8"}
              label={translate.confirm}
              onClick={pdfPrint}
            />
            <Button
              severity="secondary"
              outlined
              className={"h-8"}
              label={translate.cancel}
              onClick={handleClose}
            />
          </>
        )}
        pt={{
          header: { className: "text-center p-y" },
          closeButton: { className: "hidden" },
        }}
      >
        <div className="flex flex-col gap-3">
          <label>{translate.printData}</label>
          <Dropdown
            value={state.selectedOption}
            options={dropdownOptions}
            onChange={handleDropdownChange}
            placeholder={translate.selectType}
            optionLabel="label"
            className="w-full"
          />
          <div className="mt-4">
          <label>{translate.printCount}</label>
            <InputNumber
              value={state.barcodeCount}
              onValueChange={handleNumberChange}
              min={1}
              showButtons
              step={1}
              buttonLayout="horizontal"
              className="w-full"
            />
          </div>
        </div>
      </Dialog>
    </div>
  );
};

export default BarcodeModal;
